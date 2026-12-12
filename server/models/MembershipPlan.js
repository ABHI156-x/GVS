
import mongoose from "mongoose";

const membershipPlanSchema = new mongoose.Schema(
  {
    planName: {
      type: String,
      required: true,
      trim: true
    },

    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true
    },

    durationValue: {
      type: Number,
      required: true,
      min: 1
    },

    durationUnit: {
      type: String,
      enum: ["days", "months"],
      default: "months",
      required: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    description: {
      type: String,
      trim: true,
      default: ""
    },

    features: [{
      type: String,
      trim: true
    }],

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  { timestamps: true }
);

membershipPlanSchema.index({
  branchId: 1,
  status: 1
});

export default mongoose.model(
  "MembershipPlan",
  membershipPlanSchema
);
