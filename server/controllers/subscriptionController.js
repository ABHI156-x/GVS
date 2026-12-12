
import mongoose from "mongoose";
import Subscription from "../models/Subscription.js";
import Member from "../models/Member.js";
import MembershipPlan from "../models/MembershipPlan.js";
import createAuditLog from "../utils/createAuditLog.js";

// Convert date to UTC midnight.
const startOfUtcDay = (date = new Date()) => {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate()
    )
  );
};

// Add months without JavaScript month-overflow problems.
const addMonthsClamped = (date, months) => {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  const targetMonthDate = new Date(
    Date.UTC(year, month + months, 1)
  );

  const lastDay = new Date(
    Date.UTC(
      targetMonthDate.getUTCFullYear(),
      targetMonthDate.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  return new Date(
    Date.UTC(
      targetMonthDate.getUTCFullYear(),
      targetMonthDate.getUTCMonth(),
      Math.min(day, lastDay)
    )
  );
};

// Calculate inclusive membership end date.
const calculateEndDate = (startDate, durationValue, durationUnit) => {
  if (durationUnit === "days") {
    return new Date(
      Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth(),
        startDate.getUTCDate() + durationValue - 1
      )
    );
  }

  const anniversaryDate = addMonthsClamped(
    startDate,
    durationValue
  );

  anniversaryDate.setUTCDate(anniversaryDate.getUTCDate() - 1);

  return anniversaryDate;
};

// Check whether the staff member can manage this member's branch.
const canAccessMemberBranch = (req, member) => {
  if (req.user.role === "super_admin") {
    return true;
  }

  return (
    req.user.branchId &&
    req.user.branchId.toString() === member.branchId.toString()
  );
};

// Common function for purchasing and renewing.
const createSubscription = async (req, res, isRenewal = false) => {
  try {
    const { memberId, planId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(memberId) ||
      !mongoose.Types.ObjectId.isValid(planId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid memberId and planId are required."
      });
    }

    const member = await Member.findById(memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found."
      });
    }

    if (!canAccessMemberBranch(req, member)) {
      return res.status(403).json({
        success: false,
        message: "You cannot manage a member from another branch."
      });
    }

    if (member.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active members can purchase or renew memberships."
      });
    }

    const plan = await MembershipPlan.findOne({
      _id: planId,
      branchId: member.branchId,
      status: "active"
    });

    if (!plan) {
      return res.status(400).json({
        success: false,
        message: "Active membership plan not found for this member's branch."
      });
    }

    const today = startOfUtcDay();

    // Prevent another purchase while payment is pending.
    const pendingSubscription = await Subscription.findOne({
      memberId: member._id,
      paymentStatus: "pending",
      status: { $in: ["active", "scheduled"] },
      endDate: { $gte: today }
    });

    if (pendingSubscription) {
      return res.status(409).json({
        success: false,
        message: "This member already has a subscription awaiting payment."
      });
    }

    // Find the latest paid subscription that is still valid or scheduled.
    const previousSubscription = await Subscription.findOne({
      memberId: member._id,
      paymentStatus: "paid",
      status: { $in: ["active", "scheduled"] },
      endDate: { $gte: today }
    }).sort({ endDate: -1 });

    if (!isRenewal && previousSubscription) {
      return res.status(409).json({
        success: false,
        message: "Member already has a valid membership. Use the renewal endpoint."
      });
    }

    if (isRenewal && !previousSubscription) {
      return res.status(400).json({
        success: false,
        message: "No valid paid membership found to renew. Use the purchase endpoint."
      });
    }

    let startDate = today;
    let previousSubscriptionId = null;

    if (isRenewal && previousSubscription) {
      startDate = new Date(previousSubscription.endDate);
      startDate.setUTCDate(startDate.getUTCDate() + 1);

      previousSubscriptionId = previousSubscription._id;
    }

    const endDate = calculateEndDate(
      startDate,
      plan.durationValue,
      plan.durationUnit
    );

    const subscription = await Subscription.create({
      memberId: member._id,
      branchId: member.branchId,
      planId: plan._id,
      planName: plan.planName,
      price: plan.price,
      startDate,
      endDate,
      status: startDate > today ? "scheduled" : "active",
      paymentStatus: "pending",
      createdBy: req.user.userId,
      previousSubscriptionId
    });

    await createAuditLog({
      req,
      action: isRenewal ? "RENEW" : "CREATE",
      entityType: "Subscription",
      entityId: subscription._id,
      branchId: subscription.branchId,
      description: isRenewal
        ? `Renewed subscription (${plan.planName}) for member ${member.memberId}`
        : `Purchased subscription (${plan.planName}) for member ${member.memberId}`,
      metadata: {
        memberId: member._id,
        memberCode: member.memberId,
        planId: plan._id,
        planName: plan.planName,
        price: plan.price,
        isRenewal,
        previousSubscriptionId
      }
    });

    return res.status(201).json({
      success: true,
      message: isRenewal
        ? "Membership renewal created. Payment is pending."
        : "Membership purchase created. Payment is pending.",
      subscription
    });
  } catch (error) {
    console.error("Subscription error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create subscription.",
      error: error.message
    });
  }
};

export const purchaseSubscription = (req, res) => {
  return createSubscription(req, res, false);
};

export const renewSubscription = (req, res) => {
  return createSubscription(req, res, true);
};

// Get subscriptions, restricted to the user's branch.
export const getSubscriptions = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role !== "super_admin") {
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

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }

    const subscriptions = await Subscription.find(filter)
      .populate("memberId", "memberId firstName lastName phone")
      .populate("planId", "planName durationValue durationUnit")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions
    });
  } catch (error) {
    console.error("Get subscriptions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscriptions.",
      error: error.message
    });
  }
};

// Get a single subscription.
export const getSubscriptionById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.subscriptionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID."
      });
    }

    const filter = { _id: req.params.subscriptionId };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const subscription = await Subscription.findOne(filter)
      .populate("memberId", "memberId firstName lastName phone")
      .populate("planId", "planName durationValue durationUnit")
      .populate("createdBy", "name email");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found."
      });
    }

    return res.status(200).json({
      success: true,
      subscription
    });
  } catch (error) {
    console.error("Get subscription error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscription.",
      error: error.message
    });
  }
};
