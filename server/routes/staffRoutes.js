
import express from "express";

import {
  createStaff,
  getStaff,
  getStaffById,
  updateStaffStatus
} from "../controllers/staffController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("super_admin", "branch_manager"),
  createStaff
);

router.get(
  "/",
  authorizeRoles("super_admin", "branch_manager"),
  getStaff
);

router.get(
  "/:staffId",
  authorizeRoles("super_admin", "branch_manager"),
  getStaffById
);

router.patch(
  "/:staffId/status",
  authorizeRoles("super_admin", "branch_manager"),
  updateStaffStatus
);

export default router;
