
import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get(
  "/stats",
  authorizeRoles(
    "super_admin",
    "branch_manager",
    "receptionist",
    "trainer"
  ),
  getDashboardStats
);

export default router;
