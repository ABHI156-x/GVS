import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
    {
        memberId:{
            type:String,
            required:true,
            unique:true,
            trim:true,
            uppercase:true
        },
        userId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            default:null
        },
        branchId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Branch",
            required:true
        },
        firstName: {
            type: String,
            required: true,
            trim: true
        },
        lastName: {
            type: String,
            trim: true,
            default:""
        },
        phone: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            lowercase: true,
            trim: true
        },
        gender: {
            type: String,
            enum:["male","female","other"],
            default:null
        },
        dateOfBirth: {
            type: Date,
            default:null
        },
        joiningDate: {
            type: Date,
            default:Date.now
        },
        emergencyContact: {
            name: { type: String, trim: true },
            phone: { type: String, trim: true },
            relation: { type: String, trim: true }
        },
        status: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active"
        }
    },
    {
            timestamps:true
    }
);

memberSchema.index({ branchId: 1, status: 1 });
memberSchema.index({ userId: 1 });

const Member=mongoose.model("Member",memberSchema);
export default Member;