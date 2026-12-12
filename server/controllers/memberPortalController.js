
import Member from "../models/Member.js";
import Subscription from "../models/Subscription.js";
import Attendance from "../models/Attendance.js";
import Payment from "../models/Payment.js";
import createAuditLog from "../utils/createAuditLog.js";

const getLinkedMember = async (userId) => {
  return Member.findOne({ userId }).populate(
    "branchId",
    "name branchCode address phone email"
  );
};

export const getMyProfile = async (req, res) => {
  try {
    const member = await getLinkedMember(req.user.userId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile is not linked to this account."
      });
    }

    return res.status(200).json({
      success: true,
      member
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load member profile.",
      error: error.message
    });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      "lastName",
      "phone",
      "gender",
      "dateOfBirth",
      "emergencyContact"
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (typeof updates.lastName === "string") {
      updates.lastName = updates.lastName.trim();
    }

    if (typeof updates.phone === "string") {
      updates.phone = updates.phone.trim();
      if (!updates.phone) {
        return res.status(400).json({
          success: false,
          message: "Phone number is required."
        });
      }
    }

    if (updates.gender === "") {
      updates.gender = null;
    }

    if (
      updates.gender &&
      !["male", "female", "other"].includes(updates.gender)
    ) {
      return res.status(400).json({
        success: false,
        message: "Gender must be male, female or other."
      });
    }

    if (updates.dateOfBirth === "") {
      updates.dateOfBirth = null;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided."
      });
    }

    const member = await Member.findOneAndUpdate(
      { userId: req.user.userId },
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    ).populate("branchId", "name branchCode address phone email");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile is not linked to this account."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      member
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
      error: error.message
    });
  }
};

export const getMySubscriptions = async (req, res) => {
  try {
    const member = await Member.findOne({
      userId: req.user.userId
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found."
      });
    }

    const subscriptions = await Subscription.find({
      memberId: member._id
    })
      .populate("planId", "planName durationValue durationUnit")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load memberships.",
      error: error.message
    });
  }
};

export const getMyAttendance = async (req, res) => {
  try {
    const member = await Member.findOne({
      userId: req.user.userId
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found."
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = { memberId: member._id };

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .sort({ entryAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("entryAt source notes"),

      Attendance.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      attendance: records
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load attendance history.",
      error: error.message
    });
  }
};

export const getMyPayments = async (req, res) => {
  try {
    const member = await Member.findOne({
      userId: req.user.userId
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found."
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = { memberId: member._id };

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate("subscriptionId", "planName price startDate endDate")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Payment.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      payments
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load payment history.",
      error: error.message
    });
  }
};
