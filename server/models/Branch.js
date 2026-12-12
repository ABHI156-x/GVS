
import mongoose from "mongoose";

const branchSchema = new mongoose.Schema(
  {
    branchCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      street: { 
        type: String, 
        trim: true
     },
      city: {
         type: String,
          trim: true 
        },
      state: {
         type: String,
         trim: true
         },
      pincode: { 
        type: String, 
        trim: true 
    }
    },

    phone: {
      type: String,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  { timestamps: true }
);

const Branch = mongoose.model("Branch", branchSchema);

export default Branch;
