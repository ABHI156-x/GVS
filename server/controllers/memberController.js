
import mongoose from "mongoose";
import crypto from "crypto";
import Member from "../models/Member.js";
import Branch from "../models/Branch.js";
import createAuditLog from "../utils/createAuditLog.js";

const validateObjectId = (res, id, label) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: `Invalid ${label}`
    });
    return false;
  }

  return true;
};

// CREATE MEMBER
export const createMember = async (req, res) => {
  try {
    const {
      branchId: requestedBranchId,
      firstName,
      lastName,
      phone,
      email,
      gender,
      dateOfBirth,
      joiningDate,
      emergencyContact
    } = req.body;

    if (!firstName?.trim() || !phone?.trim()) {
      return res.status(400).json({
        success: false,
        message: "First name and phone are required"
      });
    }

    const targetBranchId =
      req.user.role === "super_admin"
        ? requestedBranchId
        : req.user.branchId;

    if (!targetBranchId) {
      return res.status(400).json({
        success: false,
        message: "Branch ID is required"
      });
    }

    if (!validateObjectId(res, targetBranchId, "branch ID")) return;

    const branch = await Branch.findOne({
      _id: targetBranchId,
      status: "active"
    });

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Active branch not found"
      });
    }

    const memberId = `GVS-${branch.branchCode}-${Date.now()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const member = await Member.create({
      memberId,
      branchId: branch._id,
      firstName: firstName.trim(),
      lastName: lastName?.trim() || "",
      phone: phone.trim(),
      email: email?.trim().toLowerCase() || undefined,
      gender,
      dateOfBirth,
      joiningDate: joiningDate || new Date(),
      emergencyContact
    });

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "Member",
      entityId: member._id,
      branchId: member.branchId,
      description: `Registered member ${member.firstName} ${member.lastName}`.trim(),
      metadata: {
        memberId: member.memberId
      }
    });

    return res.status(201).json({
      success: true,
      message: "Member registered successfully",
      member
    });

  } catch (error) {
    console.error("Create member error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to register member"
    });
  }
};


// GET MEMBERS
export const getMembers = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role === "super_admin") {
      if (req.query.branchId) {
        if (!validateObjectId(res, req.query.branchId, "branch ID")) return;

        filter.branchId = req.query.branchId;
      }
    } else {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: "No branch assigned to this account"
        });
      }

      filter.branchId = req.user.branchId;
    }

    if (typeof req.query.status === "string" && req.query.status) {
  filter.status = req.query.status;
}

if (
  typeof req.query.search === "string" &&
  req.query.search.trim()
) {
  // Escape regex special characters and limit input length.
  const search = req.query.search
    .trim()
    .slice(0, 100)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  filter.$or = [
    { firstName: { $regex: search, $options: "i" } },
    { lastName: { $regex: search, $options: "i" } },
    { memberId: { $regex: search, $options: "i" } },
    { phone: { $regex: search, $options: "i" } }
  ];
}

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const [members, total] = await Promise.all([
      Member.find(filter)
        .populate("branchId", "branchCode name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Member.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      count: members.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      members
    });

  } catch (error) {
    console.error("Get members error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve members"
    });
  }
};


// GET SINGLE MEMBER
export const getMemberById = async (req, res) => {
  if (!validateObjectId(res, req.params.memberId, "member ID")) return;
  try {
    const filter = { _id: req.params.memberId };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const member = await Member.findOne(filter)
      .populate("branchId", "branchCode name");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    return res.status(200).json({
      success: true,
      member
    });

  } catch (error) {
    console.error("Get member error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve member"
    });
  }
};


// UPDATE MEMBER
export const updateMember = async (req, res) => {
  if (!validateObjectId(res, req.params.memberId, "member ID")) return;
  try {
    const allowedFields = [
      "firstName",
      "lastName",
      "phone",
      "email",
      "gender",
      "dateOfBirth",
      "emergencyContact"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === "email" && typeof req.body[field] === "string"
            ? req.body[field].trim().toLowerCase()
            : req.body[field];
      }
    }

    if (typeof updates.firstName === "string") {
      updates.firstName = updates.firstName.trim();
    }

    if (typeof updates.lastName === "string") {
      updates.lastName = updates.lastName.trim();
    }

    if (typeof updates.phone === "string") {
      updates.phone = updates.phone.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided"
      });
    }

    const filter = { _id: req.params.memberId };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const member = await Member.findOneAndUpdate(
      filter,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    await createAuditLog({
      req,
      action: "UPDATE",
      entityType: "Member",
      entityId: member._id,
      branchId: member.branchId,
      description: `Updated member ${member.firstName} ${member.lastName}`.trim(),
      metadata: {
        updatedFields: Object.keys(updates),
        memberId: member.memberId
      }
    });

    return res.status(200).json({
      success: true,
      message: "Member updated successfully",
      member
    });

  } catch (error) {
    console.error("Update member error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update member"
    });
  }
};


// CHANGE MEMBER STATUS
export const changeMemberStatus = async (req, res) => {
  if (!validateObjectId(res, req.params.memberId, "member ID")) return;
  try {
    const { status } = req.body;

    if (!["active", "inactive", "suspended"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member status"
      });
    }

    const filter = { _id: req.params.memberId };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const member = await Member.findOneAndUpdate(
      filter,
      { $set: { status } },
      { returnDocument: "after", runValidators: true }
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    await createAuditLog({
      req,
      action: "STATUS_CHANGE",
      entityType: "Member",
      entityId: member._id,
      branchId: member.branchId,
      description: `Changed member ${member.firstName} ${member.lastName} status to ${status}`.trim(),
      metadata: {
        status,
        memberId: member.memberId
      }
    });

    return res.status(200).json({
      success: true,
      message: `Member status changed to ${status}`,
      member
    });

  } catch (error) {
    console.error("Change member status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to change member status"
    });
  }
};
