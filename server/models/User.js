import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true
        },
        password:{
            type:String,
            required:true,
            select:false
        },
        role: {
            type: String,
            enum: [
                "super_admin",
                "branch_manager",
                "receptionist",
                "trainer",
                "member"
            ],
      required: true
    },
        branchId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Branch",
            default:null
        },
        isActive:{
            type:Boolean,
            default:true
        },
        refreshTokenHash:{
            type:String,
            select:false
        },
        refreshTokenExpiresAt:{
            type:Date,
            default:null,
            select:false
        },
        lastLoginAt:{
            type:Date,
            default:null
        }
        
    },
    {
        timestamps:true
    }
);

userSchema.index({ branchId: 1, role: 1 });
userSchema.index({ refreshTokenHash: 1 });

const User = mongoose.model("User",userSchema);
export default User;