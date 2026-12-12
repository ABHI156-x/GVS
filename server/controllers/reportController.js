
import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";
import Payment from "../models/Payment.js";
import Subscription from "../models/Subscription.js";

export const getReports = async (req, res) => {
  try {
    const { type, from, to, branchId } = req.query;

    if (!["attendance", "payments", "subscriptions"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be attendance, payments or subscriptions."
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = {};

    if (req.user.role !== "super_admin") {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: "Your account is not assigned to a branch."
        });
      }

      filter.branchId = req.user.branchId;
    } else if (branchId) {
      if (!mongoose.Types.ObjectId.isValid(branchId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid branch ID."
        });
      }

      filter.branchId = branchId;
    }

    if (from || to) {
      const dateField = type === "attendance"
        ? "entryAt"
        : type === "payments"
          ? "paidAt"
          : "createdAt";

      filter[dateField] = {};

      if (from) {
        const startDate = new Date(from);

        if (Number.isNaN(startDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid from date."
          });
        }

        startDate.setHours(0, 0, 0, 0);
        filter[dateField].$gte = startDate;
      }

      if (to) {
        const endDate = new Date(to);

        if (Number.isNaN(endDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid to date."
          });
        }

        endDate.setHours(0, 0, 0, 0);
        endDate.setDate(endDate.getDate() + 1);
        filter[dateField].$lt = endDate;
      }
    }

    let Model;
    let populateFields = [];

    if (type === "attendance") {
      Model = Attendance;
      populateFields = [
        { path: "memberId", select: "memberId firstName lastName phone" },
        { path: "recordedBy", select: "name role" }
      ];
    } else if (type === "payments") {
      Model = Payment;
      populateFields = [
        { path: "memberId", select: "memberId firstName lastName phone" },
        { path: "subscriptionId", select: "planName price" },
        { path: "receivedBy", select: "name role" }
      ];

      if (req.query.status) {
        if (!["completed", "failed"].includes(req.query.status)) {
          return res.status(400).json({
            success: false,
            message: "Invalid payment status."
          });
        }

        filter.status = req.query.status;
      }
    } else {
      Model = Subscription;
      populateFields = [
        { path: "memberId", select: "memberId firstName lastName phone" },
        { path: "planId", select: "planName price" }
      ];

      if (req.query.status) {
        if (!["active", "scheduled", "expired", "cancelled"].includes(req.query.status)) {
          return res.status(400).json({
            success: false,
            message: "Invalid subscription status."
          });
        }

        filter.status = req.query.status;
      }
    }

    const skip = (page - 1) * limit;

    let query = Model.find(filter);

    for (const field of populateFields) {
      query = query.populate(field);
    }

    const [records, total] = await Promise.all([
      query.sort({ createdAt: -1 }).skip(skip).limit(limit),
      Model.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      type,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      records
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to generate report.",
      error: error.message
    });
  }
};
