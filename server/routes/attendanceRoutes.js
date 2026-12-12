
import express from "express";

import {
  recordAttendance,
  getAttendance,
  getMemberAttendance
} from "../controllers/attendanceController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("super_admin", "branch_manager", "receptionist"),
  recordAttendance
);

router.get(
  "/",
  authorizeRoles(
    "super_admin",
    "branch_manager",
    "receptionist",
    "trainer"
  ),
  getAttendance
);

router.get(
  "/member/:memberId",
  authorizeRoles(
    "super_admin",
    "branch_manager",
    "receptionist",
    "trainer"
  ),
  getMemberAttendance
);

export default router;
