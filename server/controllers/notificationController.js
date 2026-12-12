
import mongoose from "mongoose";
import Member from "../models/Member.js";
import Notification from "../models/Notification.js";
import createAuditLog from "../utils/createAuditLog.js";

export const createNotification = async (req, res) => {
  try {
    const { memberId, title, message, type = "general" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Valid memberId is required."
      });
    }

    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required."
      });
    }

    const allowedTypes = [
      "payment",
      "membership",
      "attendance",
      "account",
      "general"
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification type."
      });
    }

    const member = await Member.findById(memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found."
      });
    }

    if (
      req.user.role !== "super_admin" &&
      member.branchId.toString() !== req.user.branchId
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot notify a member from another branch."
      });
    }

    if (!member.userId) {
      return res.status(400).json({
        success: false,
        message: "This member does not have a portal account."
      });
    }

    const notification = await Notification.create({
      recipientId: member.userId,
      branchId: member.branchId,
      title: title.trim(),
      message: message.trim(),
      type
    });

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "Notification",
      entityId: notification._id,
      branchId: notification.branchId,
      description: `Created ${type} notification for member ${member.memberId}`,
      metadata: {
        recipientId: notification.recipientId,
        memberId: member._id,
        type,
        title: notification.title
      }
    });

    return res.status(201).json({
      success: true,
      message: "Notification created successfully.",
      notification
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create notification.",
      error: error.message
    });
  }
};

export const getMyNotifications = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = { recipientId: req.user.userId };

    if (req.query.unread === "true") {
      filter.isRead = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Notification.countDocuments(filter),

      Notification.countDocuments({
        recipientId: req.user.userId,
        isRead: false
      })
    ]);

    return res.status(200).json({
      success: true,
      unreadCount,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      notifications
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications.",
      error: error.message
    });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID."
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.notificationId,
        recipientId: req.user.userId
      },
      {
        $set: {
          isRead: true,
          readAt: new Date()
        }
      },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found."
      });
    }

    await createAuditLog({
      req,
      action: "UPDATE",
      entityType: "Notification",
      entityId: notification._id,
      branchId: notification.branchId,
      description: "Marked notification as read",
      metadata: {
        isRead: true
      }
    });

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update notification.",
      error: error.message
    });
  }
};
