
import mongoose from "mongoose";
import Branch from "../models/Branch.js";
import createAuditLog from "../utils/createAuditLog.js";

// CREATE BRANCH
export const createBranch = async (req, res) => {
  try {
    const {
      branchCode,
      name,
      address,
      phone,
      email
    } = req.body;

    if (!branchCode || !name || !address?.city) {
      return res.status(400).json({
        success: false,
        message: "Branch code, name and city are required"
      });
    }

    const existingBranch = await Branch.findOne({
      branchCode: branchCode.toUpperCase().trim()
    });

    if (existingBranch) {
      return res.status(409).json({
        success: false,
        message: "Branch code already exists"
      });
    }

    const branch = await Branch.create({
      branchCode,
      name,
      address,
      phone,
      email
    });

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "Branch",
      entityId: branch._id,
      branchId: branch._id,
      description: `Created branch ${branch.name}`,
      metadata: {
        branchCode: branch.branchCode,
        name: branch.name
      }
    });

    return res.status(201).json({
      success: true,
      message: "Branch created successfully",
      branch
    });

  } catch (error) {
    console.error("Create branch error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create branch"
    });
  }
};


// GET ALL BRANCHES
export const getBranches = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role !== "super_admin") {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: "No branch assigned to this account"
        });
      }

      filter._id = req.user.branchId;
    }

    const branches = await Branch.find(filter).sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: branches.length,
      branches
    });

  } catch (error) {
    console.error("Get branches error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve branches"
    });
  }
};


// GET SINGLE BRANCH
export const getBranchById = async (req, res) => {
  try {
    const branch = await Branch.findById(req.branchId);

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Branch not found"
      });
    }

    return res.status(200).json({
      success: true,
      branch
    });

  } catch (error) {
    console.error("Get branch error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve branch"
    });
  }
};


// UPDATE BRANCH
export const updateBranch = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "address",
      "phone",
      "email"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided"
      });
    }

    const branch = await Branch.findByIdAndUpdate(
      req.branchId,
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Branch not found"
      });
    }

    await createAuditLog({
      req,
      action: "UPDATE",
      entityType: "Branch",
      entityId: branch._id,
      branchId: branch._id,
      description: `Updated branch ${branch.name}`,
      metadata: {
        updatedFields: Object.keys(updates)
      }
    });

    return res.status(200).json({
      success: true,
      message: "Branch updated successfully",
      branch
    });

  } catch (error) {
    console.error("Update branch error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update branch"
    });
  }
};


// ACTIVATE / DEACTIVATE BRANCH
export const changeBranchStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.isValidObjectId(req.params.branchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid branch ID"
      });
    }

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive"
      });
    }

    const branch = await Branch.findByIdAndUpdate(
      req.params.branchId,
      { $set: { status } },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Branch not found"
      });
    }

    await createAuditLog({
      req,
      action: "STATUS_CHANGE",
      entityType: "Branch",
      entityId: branch._id,
      branchId: branch._id,
      description: `Changed branch ${branch.name} status to ${status}`,
      metadata: {
        status
      }
    });

    return res.status(200).json({
      success: true,
      message: `Branch ${status} successfully`,
      branch
    });

  } catch (error) {
    console.error("Change branch status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to change branch status"
    });
  }
};
