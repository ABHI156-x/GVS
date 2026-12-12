
import mongoose from "mongoose";

const branchTransferSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true
    },
    fromBranchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true
    },
    toBranchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    effectiveAt: {
      type: Date,
      required: true,
      default: Date.now
    },
    status: {
      type: String,
      enum: ["completed", "cancelled"],
      default: "completed"
    },
    transferredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

branchTransferSchema.index({ memberId: 1, createdAt: -1 });
branchTransferSchema.index({ fromBranchId: 1, createdAt: -1 });
branchTransferSchema.index({ toBranchId: 1, createdAt: -1 });

export default mongoose.model("BranchTransfer", branchTransferSchema);
