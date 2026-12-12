
import express from "express";

import { getAuditLogs } from "../controllers/auditLogController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get(
  "/",
  authorizeRoles("super_admin", "branch_manager"),
  getAuditLogs
);

export default router;
