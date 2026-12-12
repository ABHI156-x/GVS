
import express from "express";

import {createMember,getMembers,getMemberById,updateMember,changeMemberStatus} from "../controllers/memberController.js";

import {protect,authorizeRoles} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Register a member
router.post("/",authorizeRoles("super_admin", "branch_manager", "receptionist"),createMember);

// List members
router.get("/",authorizeRoles("super_admin", "branch_manager", "receptionist", "trainer"),getMembers);

// Get one member
router.get("/:memberId",authorizeRoles("super_admin", "branch_manager", "receptionist", "trainer"),getMemberById);

// Update member details
router.patch("/:memberId",authorizeRoles("super_admin", "branch_manager", "receptionist"),updateMember);

// Change member status
router.patch("/:memberId/status",authorizeRoles("super_admin", "branch_manager"),changeMemberStatus);

export default router;
