
import express from "express";

import {
  transferMember,
  getBranchTransfers,
  getMemberTransferHistory
} from "../controllers/branchTransferController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("super_admin"),
  transferMember
);

router.get(
  "/",
  authorizeRoles("super_admin", "branch_manager"),
  getBranchTransfers
);

router.get(
  "/member/:memberId",
  authorizeRoles("super_admin", "branch_manager"),
  getMemberTransferHistory
);

export default router;
