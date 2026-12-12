
import express from "express";

import {
  createMembershipPlan,
  getMembershipPlans,
  getMembershipPlanById,
  updateMembershipPlan,
  changeMembershipPlanStatus
} from "../controllers/membershipPlanController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Create plan
router.post(
  "/",
  authorizeRoles("super_admin", "branch_manager"),
  createMembershipPlan
);

// List plans
router.get(
  "/",
  authorizeRoles(
    "super_admin",
    "branch_manager",
    "receptionist",
    "trainer"
  ),
  getMembershipPlans
);

// Get one plan
router.get(
  "/:planId",
  authorizeRoles(
    "super_admin",
    "branch_manager",
    "receptionist",
    "trainer"
  ),
  getMembershipPlanById
);

// Update plan
router.patch(
  "/:planId",
  authorizeRoles("super_admin", "branch_manager"),
  updateMembershipPlan
);

// Change plan status
router.patch(
  "/:planId/status",
  authorizeRoles("super_admin", "branch_manager"),
  changeMembershipPlanStatus
);

export default router;
