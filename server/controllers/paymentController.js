
import mongoose from "mongoose";
import crypto from "crypto";

import Payment from "../models/Payment.js";
import Subscription from "../models/Subscription.js";
import createAuditLog from "../utils/createAuditLog.js";

// Record a payment against a pending subscription.
export const recordPayment = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      subscriptionId,
      paymentMethod,
      transactionReference = "",
      notes = "",
      status = "completed"
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(subscriptionId)) {
      return res.status(400).json({
        success: false,
        message: "A valid subscriptionId is required."
      });
    }

    const allowedMethods = [
      "cash",
      "upi",
      "card",
      "bank_transfer",
      "other"
    ];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method."
      });
    }

    if (!["completed", "failed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Payment status must be completed or failed."
      });
    }

    if (
      typeof transactionReference !== "string" ||
      typeof notes !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction reference or notes."
      });
    }

    const subscriptionFilter = {
      _id: subscriptionId
    };

    if (req.user.role !== "super_admin") {
      subscriptionFilter.branchId = req.user.branchId;
    }

    const existingSubscription = await Subscription.findOne(
      subscriptionFilter
    );

    if (!existingSubscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found."
      });
    }

    if (existingSubscription.paymentStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This subscription does not have a pending payment."
      });
    }

    if (
      !["active", "scheduled"].includes(existingSubscription.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment cannot be recorded for this subscription."
      });
    }

    let createdPayment;

    await session.withTransaction(async () => {
      // Recheck pending status inside the transaction to prevent
      // two staff members from completing the same payment.
      const subscription = await Subscription.findOne({
        ...subscriptionFilter,
        paymentStatus: "pending",
        status: { $in: ["active", "scheduled"] }
      }).session(session);

      if (!subscription) {
        const error = new Error(
          "Subscription payment has already been processed."
        );
        error.statusCode = 409;
        throw error;
      }

      const now = new Date();

      const receiptNumber =
        `GVS-PAY-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

      const payment = await Payment.create(
        [
          {
            receiptNumber,
            subscriptionId: subscription._id,
            memberId: subscription.memberId,
            branchId: subscription.branchId,
            amount: subscription.price,
            paymentMethod,
            status,
            transactionReference: transactionReference.trim(),
            notes: notes.trim(),
            receivedBy: req.user.userId,
            paidAt: status === "completed" ? now : null
          }
        ],
        { session }
      );

      createdPayment = payment[0];

      if (status === "completed") {
        const updateResult = await Subscription.updateOne(
          {
            _id: subscription._id,
            paymentStatus: "pending"
          },
          {
            $set: {
              paymentStatus: "paid",
              paymentMethod,
              paymentReference: transactionReference.trim(),
              paidAt: now
            }
          },
          { session }
        );

        if (updateResult.modifiedCount !== 1) {
          const error = new Error(
            "Subscription payment could not be updated."
          );
          error.statusCode = 409;
          throw error;
        }
      }
    });

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "Payment",
      entityId: createdPayment._id,
      branchId: createdPayment.branchId,
      description: `Recorded ${status} payment ${createdPayment.receiptNumber}`,
      metadata: {
        receiptNumber: createdPayment.receiptNumber,
        subscriptionId: createdPayment.subscriptionId,
        memberId: createdPayment.memberId,
        amount: createdPayment.amount,
        paymentMethod,
        status
      }
    });

    return res.status(201).json({
      success: true,
      message:
        status === "completed"
          ? "Payment recorded successfully. Membership payment confirmed."
          : "Failed payment recorded. Subscription remains unpaid.",
      payment: createdPayment
    });
  } catch (error) {
    console.error("Record payment error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to record payment.",
      error: error.statusCode ? undefined : error.message
    });
  } finally {
    await session.endSession();
  }
};

// Get payment history.
export const getPayments = async (req, res) => {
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

    if (req.query.subscriptionId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.subscriptionId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subscriptionId."
        });
      }

      filter.subscriptionId = req.query.subscriptionId;
    }

    if (req.query.status) {
      if (!["completed", "failed"].includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status."
        });
      }

      filter.status = req.query.status;
    }

    const payments = await Payment.find(filter)
      .populate("memberId", "memberId firstName lastName phone")
      .populate("subscriptionId", "planName price startDate endDate")
      .populate("receivedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments
    });
  } catch (error) {
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payments.",
      error: error.message
    });
  }
};

// Get one payment receipt.
export const getPaymentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.paymentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID."
      });
    }

    const filter = {
      _id: req.params.paymentId
    };

    if (req.user.role !== "super_admin") {
      filter.branchId = req.user.branchId;
    }

    const payment = await Payment.findOne(filter)
      .populate("memberId", "memberId firstName lastName phone email")
      .populate("subscriptionId", "planName price startDate endDate")
      .populate("receivedBy", "name email");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found."
      });
    }

    return res.status(200).json({
      success: true,
      payment
    });
  } catch (error) {
    console.error("Get payment details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment details.",
      error: error.message
    });
  }
};
