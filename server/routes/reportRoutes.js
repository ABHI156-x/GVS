
import express from "express";
import { getReports } from "../controllers/reportController.js";
import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get(
  "/",
  authorizeRoles("super_admin", "branch_manager"),
  getReports
);

export default router;
