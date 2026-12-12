import mongoose from "mongoose";
import Member from "../models/Member.js";
import User from "../models/User.js";
import Branch from "../models/Branch.js";
import Subscription from "../models/Subscription.js";
import BranchTransfer from "../models/BranchTransfer.js";
import createAuditLog from "../utils/createAuditLog.js";

export const transferMember = async (req, res) => {
  const { memberId, toBranchId, reason } = req.body;

  if (
    !mongoose.Types.ObjectId.isValid(memberId) ||
    !mongoose.Types.ObjectId.isValid(toBranchId)
  ) {
    return res.status(400).json({
      message: "Valid memberId and toBranchId are required."
    });
  }

  if (typeof reason !== "string" || !reason.trim()) {
    return res.status(400).json({
      message: "Transfer reason is required."
    });
  }

  const session = await mongoose.startSession();

  try {
    let transfer;

    await session.withTransaction(async () => {
      const member = await Member.findById(memberId).session(session);

      if (!member) {
        const error = new Error("Member not found.");
        error.statusCode = 404;
        throw error;
      }

      // Optional: Prevent branch managers from transferring members outside their branch
      if (
        req.user.role !== "super_admin" &&
        member.branchId?.toString() !== req.user.branchId?.toString()
      ) {
        const error = new Error("Access denied: you can only transfer members from your branch.");
        error.statusCode = 403;
        throw error;
      }

      const targetBranch = await Branch.findById(toBranchId).session(session);

      if (!targetBranch || targetBranch.status !== "active") {
        const error = new Error("Target branch not found or inactive.");
        error.statusCode = 400;
        throw error;
      }

      if (member.branchId?.toString() === toBranchId) {
        const error = new Error("Member already belongs to this branch.");
        error.statusCode = 400;
        throw error;
      }

      // Block transfer if the member has a pending subscription payment.
      const pendingSubscription = await Subscription.findOne({
        memberId: member._id,
        status: { $in: ["active", "scheduled"] },
        paymentStatus: "pending"
      }).session(session);

      if (pendingSubscription) {
        const error = new Error(
          "Transfer blocked: member has a pending subscription payment."
        );
        error.statusCode = 409;
        throw error;
      }

      // Block transfer if the member has an active or upcoming paid subscription.
      const validPaidSubscription = await Subscription.findOne({
        memberId: member._id,
        paymentStatus: "paid",
        status: { $in: ["active", "scheduled"] },
        endDate: { $gte: new Date() }
      }).session(session);

      if (validPaidSubscription) {
        const error = new Error(
          "Transfer blocked: member has an active or upcoming paid subscription. Complete the subscription first."
        );
        error.statusCode = 409;
        throw error;
      }

      const oldBranchId = member.branchId;

      const newTransfer = new BranchTransfer({
        memberId: member._id,
        fromBranchId: oldBranchId,
        toBranchId: targetBranch._id,
        reason: reason.trim(),
        effectiveAt: new Date(),
        status: "completed",
        transferredBy: req.user.userId
      });

      await newTransfer.save({ session });

            member.branchId = targetBranch._id;
      await member.save({ session });

      // Keep the linked member login account in the same branch.
      if (member.userId) {
        const linkedUserUpdate = await User.updateOne(
          {
            _id: member.userId,
            role: "member"
          },
          {
            $set: {
              branchId: targetBranch._id
            }
          },
          { session }
        );

        if (linkedUserUpdate.matchedCount !== 1) {
          throw new Error("Linked member account could not be updated.");
        }
      }

      transfer = newTransfer;
      
    });

    await createAuditLog({
      req,
      action: "TRANSFER",
      entityType: "BranchTransfer",
      entityId: transfer._id,
      branchId: transfer.toBranchId,
      description: `Transferred member ${transfer.memberId} to branch ${transfer.toBranchId}`,
      metadata: {
        memberId: transfer.memberId,
        fromBranchId: transfer.fromBranchId,
        toBranchId: transfer.toBranchId,
        reason: transfer.reason
      }
    });

    return res.status(201).json({
      message: "Member transferred successfully.",
      transfer
    });
  } catch (error) {
    console.error("Member transfer error:", error);

    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Unable to transfer member."
    });
  } finally {
    await session.endSession();
  }
};

export const getBranchTransfers = async (req, res) => {
  try {
    const filter = {};

    // Branch managers can only see transfers involving their own branch.
    if (req.user.role !== "super_admin") {
      if (!req.user.branchId) {
        return res.status(403).json({ message: "Branch access not configured." });
      }

      filter.$or = [
        { fromBranchId: req.user.branchId },
        { toBranchId: req.user.branchId }
      ];
    } else if (req.query.branchId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.branchId)) {
        return res.status(400).json({ message: "Invalid branchId." });
      }

      filter.$or = [
        { fromBranchId: req.query.branchId },
        { toBranchId: req.query.branchId }
      ];
    }

    const transfers = await BranchTransfer.find(filter)
      .populate("memberId", "memberId firstName lastName phone")
      .populate("fromBranchId", "name branchCode")
      .populate("toBranchId", "name branchCode")
      .populate("transferredBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: transfers.length,
      transfers
    });
  } catch (error) {
    console.error("Get branch transfers error:", error);
    return res.status(500).json({
      message: "Unable to fetch branch transfers."
    });
  }
};

export const getMemberTransferHistory = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid memberId." });
    }

    const member = await Member.findById(memberId);

    if (!member) {
      return res.status(404).json({ message: "Member not found." });
    }

    const transfers = await BranchTransfer.find({ memberId })
      .populate("fromBranchId", "name branchCode")
      .populate("toBranchId", "name branchCode")
      .populate("transferredBy", "name email")
      .sort({ createdAt: -1 });

    if (req.user.role !== "super_admin") {
      const branchId = req.user.branchId?.toString();

      const hasAccess =
        member.branchId?.toString() === branchId ||
        transfers.some(
          (item) =>
            item.fromBranchId?._id?.toString() === branchId ||
            item.toBranchId?._id?.toString() === branchId
        );

      if (!hasAccess) {
        return res.status(403).json({
          message: "Access denied for this member."
        });
      }
    }

    return res.status(200).json({
      memberId,
      count: transfers.length,
      transfers
    });
  } catch (error) {
    console.error("Member transfer history error:", error);
    return res.status(500).json({
      message: "Unable to fetch member transfer history."
    });
  }
};
