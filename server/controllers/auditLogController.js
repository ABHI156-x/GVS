
import mongoose from "mongoose";
import AuditLog from "../models/AuditLog.js";

export const getAuditLogs = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role !== "super_admin") {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: "Your account is not assigned to a branch."
        });
      }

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

    if (req.query.action) {
      filter.action = req.query.action;
    }

    if (req.query.entityType) {
      filter.entityType = req.query.entityType;
    }

    if (req.query.from || req.query.to) {
      filter.createdAt = {};

      if (req.query.from) {
        const from = new Date(req.query.from);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid from date."
          });
        }

        from.setHours(0, 0, 0, 0);
        filter.createdAt.$gte = from;
      }

      if (req.query.to) {
        const to = new Date(req.query.to);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid to date."
          });
        }

        to.setHours(0, 0, 0, 0);
        to.setDate(to.getDate() + 1);
        filter.createdAt.$lt = to;
      }
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate("actorId", "name email role")
        .populate("branchId", "name branchCode")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      AuditLog.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      logs
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch audit logs.",
      error: error.message
    });
  }
};
