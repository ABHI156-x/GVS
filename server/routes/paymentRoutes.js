import express from "express";

import {
  recordPayment,
  getPayments,
  getPaymentById,
} from "../controllers/paymentController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("super_admin", "branch_manager", "receptionist"),
  recordPayment,
);

router.get(
  "/",
  authorizeRoles("super_admin", "branch_manager", "receptionist"),
  getPayments,
);

router.get(
  "/:paymentId",
  authorizeRoles("super_admin", "branch_manager", "receptionist"),
  getPaymentById,
);

export default router;
