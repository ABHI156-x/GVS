
import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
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

    entryAt: {
      type: Date,
      default: Date.now,
      required: true
    },

    source: {
      type: String,
      enum: ["manual", "device"],
      default: "manual"
    },

    deviceReference: {
      type: String,
      trim: true,
      default: ""
    },

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    notes: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { timestamps: true }
);

attendanceSchema.index({ branchId: 1, entryAt: -1 });
attendanceSchema.index({ memberId: 1, entryAt: -1 });

export default mongoose.model("Attendance", attendanceSchema);
