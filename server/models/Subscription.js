
import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true
    },

    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true
    },

    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MembershipPlan",
      required: true
    },

    planName: {
      type: String,
      required: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ["active", "scheduled", "expired", "cancelled"],
      default: "active"
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "card", "online", "bank_transfer", "other"],
      default: null
    },

    paymentReference: {
      type: String,
      trim: true,
      default: ""
    },

    paidAt: {
      type: Date,
      default: null
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    previousSubscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      default: null
    }
  },
  { timestamps: true }
);

subscriptionSchema.index({ memberId: 1, status: 1 });
subscriptionSchema.index({ branchId: 1, endDate: 1 });
subscriptionSchema.index({ memberId: 1, paymentStatus: 1 });

export default mongoose.model("Subscription", subscriptionSchema);
