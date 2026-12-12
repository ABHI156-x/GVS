import express from "express";
import {
  purchaseSubscription,
  renewSubscription,
  getSubscriptions,
  getSubscriptionById
} from "../controllers/subscriptionController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

const subscriptionStaff = authorizeRoles(
  "super_admin",
  "branch_manager",
  "receptionist"
);

const subscriptionViewers = authorizeRoles(
  "super_admin",
  "branch_manager",
  "receptionist",
  "trainer"
);

router.post("/purchase", subscriptionStaff, purchaseSubscription);
router.post("/renew", subscriptionStaff, renewSubscription);
router.get("/", subscriptionViewers, getSubscriptions);
router.get("/:subscriptionId", subscriptionViewers, getSubscriptionById);

export default router;
