
import mongoose from "mongoose";
import MembershipPlan from "../models/MembershipPlan.js";
import Branch from "../models/Branch.js";
import createAuditLog from "../utils/createAuditLog.js";

// CREATE MEMBERSHIP PLAN
export const createMembershipPlan = async (req, res) => {
  try {
    const {
      branchId: requestedBranchId,
      planName,
      durationValue,
      durationUnit,
      price,
      description,
      features
    } = req.body;

    if (!planName?.trim() || !durationValue || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Plan name, duration and price are required"
      });
    }

    if (
      !Number.isInteger(Number(durationValue)) ||
      Number(durationValue) < 1 ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid duration or price"
      });
    }

    if (
      durationUnit !== undefined &&
      !["days", "months"].includes(durationUnit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration unit must be days or months"
      });
    }

    if (
      features !== undefined &&
      (!Array.isArray(features) ||
        !features.every((item) => typeof item === "string"))
    ) {
      return res.status(400).json({
        success: false,
        message: "Features must be an array of text values"
      });
    }

    const targetBranchId =
      req.user.role === "super_admin"
        ? requestedBranchId
        : req.user.branchId;

    if (
      !targetBranchId ||
      !mongoose.isValidObjectId(targetBranchId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid branch ID is required"
      });
    }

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

    const plan = await MembershipPlan.create({
      branchId: branch._id,
      planName: planName.trim(),
      durationValue: Number(durationValue),
      durationUnit: durationUnit || "months",
      price: Number(price),
      description: description || "",
      features: features || []
    });

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "MembershipPlan",
      entityId: plan._id,
      branchId: plan.branchId,
      description: `Created membership plan ${plan.planName}`,
      metadata: {
        planName: plan.planName,
        durationValue: plan.durationValue,
        durationUnit: plan.durationUnit,
        price: plan.price
      }
    });

    return res.status(201).json({
      success: true,
      message: "Membership plan created successfully",
      plan
    });

  } catch (error) {
    console.error("Create plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create membership plan"
    });
  }
};


// GET MEMBERSHIP PLANS
export const getMembershipPlans = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role !== "super_admin") {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: "No branch assigned to this account"
        });
      }

      filter.branchId = req.user.branchId;
    } else if (req.query.branchId) {
      if (!mongoose.isValidObjectId(req.query.branchId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid branch ID"
        });
      }

      filter.branchId = req.query.branchId;
    }

    if (req.query.status) {
      if (!["active", "inactive"].includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid plan status"
        });
      }

      filter.status = req.query.status;
    }

    const plans = await MembershipPlan.find(filter)
      .populate("branchId", "branchCode name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans
    });

  } catch (error) {
    console.error("Get plans error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve membership plans"
    });
  }
};


// GET SINGLE MEMBERSHIP PLAN
export const getMembershipPlanById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID"
      });
    }

    const filter = { _id: req.params.planId };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const plan = await MembershipPlan.findOne(filter)
      .populate("branchId", "branchCode name");

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found"
      });
    }

    return res.status(200).json({
      success: true,
      plan
    });

  } catch (error) {
    console.error("Get plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve membership plan"
    });
  }
};


// UPDATE MEMBERSHIP PLAN
export const updateMembershipPlan = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID"
      });
    }

    const allowedFields = [
      "planName",
      "durationValue",
      "durationUnit",
      "price",
      "description",
      "features"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.planName !== undefined) {
      if (
        typeof updates.planName !== "string" ||
        !updates.planName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Plan name cannot be empty"
        });
      }

      updates.planName = updates.planName.trim();
    }

    if (updates.durationValue !== undefined) {
      if (
        !Number.isInteger(Number(updates.durationValue)) ||
        Number(updates.durationValue) < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Duration must be a positive whole number"
        });
      }

      updates.durationValue = Number(updates.durationValue);
    }

    if (updates.durationUnit !== undefined &&
      !["days", "months"].includes(updates.durationUnit)) {
      return res.status(400).json({
        success: false,
        message: "Duration unit must be days or months"
      });
    }

    if (updates.price !== undefined) {
      if (
        !Number.isFinite(Number(updates.price)) ||
        Number(updates.price) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Price must be a valid non-negative number"
        });
      }

      updates.price = Number(updates.price);
    }

    if (
      updates.features !== undefined &&
      (!Array.isArray(updates.features) ||
        !updates.features.every((item) => typeof item === "string"))
    ) {
      return res.status(400).json({
        success: false,
        message: "Features must be an array of text values"
      });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided"
      });
    }

    const filter = { _id: req.params.planId };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const plan = await MembershipPlan.findOneAndUpdate(
      filter,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found"
      });
    }

    await createAuditLog({
      req,
      action: "UPDATE",
      entityType: "MembershipPlan",
      entityId: plan._id,
      branchId: plan.branchId,
      description: `Updated membership plan ${plan.planName}`,
      metadata: {
        updatedFields: Object.keys(updates)
      }
    });

    return res.status(200).json({
      success: true,
      message: "Membership plan updated successfully",
      plan
    });

  } catch (error) {
    console.error("Update plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update membership plan"
    });
  }
};


// ACTIVATE / DEACTIVATE PLAN
export const changeMembershipPlanStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.isValidObjectId(req.params.planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID"
      });
    }

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive"
      });
    }

    const filter = { _id: req.params.planId };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const plan = await MembershipPlan.findOneAndUpdate(
      filter,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found"
      });
    }

    await createAuditLog({
      req,
      action: "STATUS_CHANGE",
      entityType: "MembershipPlan",
      entityId: plan._id,
      branchId: plan.branchId,
      description: `Changed membership plan ${plan.planName} status to ${status}`,
      metadata: {
        status
      }
    });

    return res.status(200).json({
      success: true,
      message: `Membership plan ${status} successfully`,
      plan
    });

  } catch (error) {
    console.error("Change plan status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to change membership plan status"
    });
  }
};
