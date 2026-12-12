
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Branch from "../models/Branch.js";
import createAuditLog from "../utils/createAuditLog.js";

const allowedStaffRoles = ["branch_manager", "receptionist", "trainer"];

export const createStaff = async (req, res) => {
  try {
    const { name, email, password, role, branchId } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and role are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    if (!allowedStaffRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role."
      });
    }

    let assignedBranchId;

    if (req.user.role === "super_admin") {
      if (!branchId || !mongoose.Types.ObjectId.isValid(branchId)) {
        return res.status(400).json({
          success: false,
          message: "A valid branchId is required."
        });
      }

      assignedBranchId = branchId;
    } else {
      if (!["receptionist", "trainer"].includes(role)) {
        return res.status(403).json({
          success: false,
          message: "Branch managers can create only receptionists and trainers."
        });
      }

      assignedBranchId = req.user.branchId;
    }

    const branch = await Branch.findOne({
      _id: assignedBranchId,
      status: "active"
    });

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Active branch not found."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const staff = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      branchId: assignedBranchId
    });

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "User",
      entityId: staff._id,
      branchId: staff.branchId,
      description: `Created ${staff.role} account for ${staff.name}`,
      metadata: {
        role: staff.role,
        email: staff.email
      }
    });

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully.",
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        branchId: staff.branchId,
        isActive: staff.isActive
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create staff account.",
      error: error.message
    });
  }
};

export const getStaff = async (req, res) => {
  try {
    const filter = {
      role: { $in: allowedStaffRoles }
    };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    } else if (req.query.branchId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.branchId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid branch ID."
        });
      }

      filter.branchId = req.query.branchId;
    }

    if (req.query.role) {
      if (!allowedStaffRoles.includes(req.query.role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff role filter."
        });
      }

      filter.role = req.query.role;
    }

    if (req.query.status === "active") filter.isActive = true;
    if (req.query.status === "inactive") filter.isActive = false;

    const staff = await User.find(filter)
      .select("-password -refreshTokenHash")
      .populate("branchId", "name branchCode")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: staff.length,
      staff
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch staff.",
      error: error.message
    });
  }
};

export const getStaffById = async (req, res) => {
  try {
    const { staffId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(staffId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID."
      });
    }

    const staff = await User.findOne({
      _id: staffId,
      role: { $in: allowedStaffRoles }
    })
      .select("-password -refreshTokenHash")
      .populate("branchId", "name branchCode");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found."
      });
    }

    if (
      req.user.role !== "super_admin" &&
      staff.branchId?._id.toString() !== req.user.branchId
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied."
      });
    }

    return res.status(200).json({
      success: true,
      staff
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch staff member.",
      error: error.message
    });
  }
};

export const updateStaffStatus = async (req, res) => {
  try {
    const { staffId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(staffId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID."
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false."
      });
    }

    const staff = await User.findOne({
      _id: staffId,
      role: { $in: allowedStaffRoles }
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found."
      });
    }

    if (
      req.user.role !== "super_admin" &&
      staff.branchId?.toString() !== req.user.branchId
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot modify staff from another branch."
      });
    }

    if (staff._id.toString() === req.user.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account."
      });
    }

    staff.isActive = isActive;
    await staff.save();

    await createAuditLog({
      req,
      action: "STATUS_CHANGE",
      entityType: "User",
      entityId: staff._id,
      branchId: staff.branchId,
      description: `${isActive ? "Activated" : "Deactivated"} staff account ${staff.name}`,
      metadata: {
        role: staff.role,
        isActive
      }
    });

    return res.status(200).json({
      success: true,
      message: `Staff account ${isActive ? "activated" : "deactivated"} successfully.`,
      staff: {
        id: staff._id,
        name: staff.name,
        role: staff.role,
        isActive: staff.isActive
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update staff status.",
      error: error.message
    });
  }
};
