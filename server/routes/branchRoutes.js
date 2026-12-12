
import express from "express";

import {createBranch,getBranches,getBranchById,updateBranch,changeBranchStatus} from "../controllers/branchController.js";

import {protect,authorizeRoles,authorizeBranch} from "../middleware/authMiddleware.js";

const router = express.Router();

// All branch routes require authentication
router.use(protect);

// Create branch - Super Admin only
router.post("/",authorizeRoles("super_admin"),createBranch);

// List branches
router.get("/", getBranches);

// Get one branch
router.get("/:branchId",authorizeBranch,getBranchById);

// Update branch
router.patch("/:branchId",authorizeBranch,authorizeRoles("super_admin", "branch_manager"),updateBranch);

// Change status - Super Admin only
router.patch("/:branchId/status",authorizeRoles("super_admin"),changeBranchStatus);

export default router;
