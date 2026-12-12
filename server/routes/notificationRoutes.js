
import express from "express";

import {
  createNotification,
  getMyNotifications,
  markNotificationRead
} from "../controllers/notificationController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getMyNotifications);

router.patch("/:notificationId/read", markNotificationRead);

router.post(
  "/",
  authorizeRoles("super_admin", "branch_manager", "receptionist"),
  createNotification
);

export default router;
