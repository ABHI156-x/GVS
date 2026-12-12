
import express from "express";

import {
  getMyProfile,
  updateMyProfile,
  getMySubscriptions,
  getMyAttendance,
  getMyPayments
} from "../controllers/memberPortalController.js";

import { createMemberAccount } from "../controllers/memberAccountController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All member portal endpoints require authentication.
router.use(protect);

// Staff create member login accounts.
router.post(
  "/accounts/:memberId",
  authorizeRoles("super_admin", "branch_manager", "receptionist"),
  createMemberAccount
);

// Members can access only their own portal data.
router.get(
  "/me/profile",
  authorizeRoles("member"),
  getMyProfile
);

router.patch(
  "/me/profile",
  authorizeRoles("member"),
  updateMyProfile
);

router.get(
  "/me/subscriptions",
  authorizeRoles("member"),
  getMySubscriptions
);

router.get(
  "/me/attendance",
  authorizeRoles("member"),
  getMyAttendance
);

router.get(
  "/me/payments",
  authorizeRoles("member"),
  getMyPayments
);

export default router;
