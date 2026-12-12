
import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";
import Member from "../models/Member.js";
import Subscription from "../models/Subscription.js";
import createAuditLog from "../utils/createAuditLog.js";
// Record a member's gym entry.
export const recordAttendance = async (req, res) => {
  try {
    const {
      memberId,
      source = "manual",
      deviceReference = "",
      notes = ""
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "A valid memberId is required."
      });
    }

    if (!["manual", "device"].includes(source)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance source."
      });
    }

    if (
      typeof deviceReference !== "string" ||
      typeof notes !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid device reference or notes."
      });
    }

    const member = await Member.findById(memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found."
      });
    }

    if (member.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Inactive or suspended members cannot enter."
      });
    }

    // Branch staff can only record attendance for their own branch.
    if (
      req.user.role !== "super_admin" &&
      req.user.branchId?.toString() !== member.branchId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot record attendance for another branch."
      });
    }

    // A valid paid membership is required for entry.
    const now = new Date();


    const validSubscription = await Subscription.findOne({
      memberId: member._id,
      branchId: member.branchId,
      paymentStatus: "paid",
      status: { $in: ["active", "scheduled"] },
      startDate: { $lte: now },
      endDate: { $gte: now }
    });

    if (!validSubscription) {
      return res.status(403).json({
        success: false,
        message: "Member does not have a valid paid membership."
      });
    }

    // Avoid repeated scans within a short interval.
    const duplicateWindow = new Date(Date.now() - 60 * 1000);

    const recentEntry = await Attendance.findOne({
      memberId: member._id,
      branchId: member.branchId,
      entryAt: { $gte: duplicateWindow }
    }).sort({ entryAt: -1 });

    if (recentEntry) {
      return res.status(409).json({
        success: false,
        message: "Recent entry already recorded for this member.",
        attendance: recentEntry
      });
    }

    const attendance = await Attendance.create({
      memberId: member._id,
      branchId: member.branchId,
      source,
      deviceReference: deviceReference.trim(),
      notes: notes.trim(),
      recordedBy: req.user.userId,
      entryAt: now
    });

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "Attendance",
      entityId: attendance._id,
      branchId: attendance.branchId,
      description: `Recorded attendance for member ${member.memberId}`,
      metadata: {
        memberId: member._id,
        memberCode: member.memberId,
        source,
        deviceReference: attendance.deviceReference
      }
    });

    return res.status(201).json({
      success: true,
      message: "Member entry recorded successfully.",
      attendance
    });
  } catch (error) {
    console.error("Record attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record attendance.",
      error: error.message
    });
  }
};

// Get attendance records with optional filters.
export const getAttendance = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role !== "super_admin") {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: "No branch assigned to this account."
        });
      }

      filter.branchId = req.user.branchId;
    } else if (req.query.branchId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.branchId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid branchId."
        });
      }

      filter.branchId = req.query.branchId;
    }

    if (req.query.memberId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.memberId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid memberId."
        });
      }

      filter.memberId = req.query.memberId;
    }

    if (req.query.from || req.query.to) {
      filter.entryAt = {};

      if (req.query.from) {
        const from = new Date(req.query.from);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid from date."
          });
        }

        filter.entryAt.$gte = from;
      }

      if (req.query.to) {
        const to = new Date(req.query.to);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid to date."
          });
        }

        // Include the entire selected date when YYYY-MM-DD is supplied.
        if (/^\d{4}-\d{2}-\d{2}$/.test(req.query.to)) {
          to.setUTCHours(23, 59, 59, 999);
        }

        filter.entryAt.$lte = to;
      }

      if (
        filter.entryAt.$gte &&
        filter.entryAt.$lte &&
        filter.entryAt.$gte > filter.entryAt.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "The from date must not be after the to date."
        });
      }
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const [attendance, total] = await Promise.all([
      Attendance.find(filter)
        .populate("memberId", "memberId firstName lastName phone")
        .populate("recordedBy", "name role")
        .sort({ entryAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Attendance.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      attendance
    });
  } catch (error) {
    console.error("Get attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance.",
      error: error.message
    });
  }
};

// Get a member's attendance history.
export const getMemberAttendance = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid memberId."
      });
    }

    const member = await Member.findById(memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found."
      });
    }

    if (
      req.user.role !== "super_admin" &&
      req.user.branchId?.toString() !== member.branchId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot view another branch's attendance."
      });
    }

    const attendance = await Attendance.find({
      memberId: member._id,
      branchId: member.branchId
    })
      .sort({ entryAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: attendance.length,
      attendance
    });
  } catch (error) {
    console.error("Member attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch member attendance.",
      error: error.message
    });
  }
};
