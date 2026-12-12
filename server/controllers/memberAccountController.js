
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Member from "../models/Member.js";
import Branch from "../models/Branch.js";
import User from "../models/User.js";
import createAuditLog from "../utils/createAuditLog.js";

export const createMemberAccount = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { password } = req.body;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID."
      });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    const member = await Member.findById(memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found."
      });
    }

    if (
      req.user.role !== "super_admin" &&
      member.branchId.toString() !== req.user.branchId
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot create an account for another branch's member."
      });
    }

    if (member.userId) {
      return res.status(409).json({
        success: false,
        message: "This member already has a login account."
      });
    }

    if (!member.email) {
      return res.status(400).json({
        success: false,
        message: "Add an email address to the member profile first."
      });
    }

    const branch = await Branch.findOne({
      _id: member.branchId,
      status: "active"
    });

    if (!branch) {
      return res.status(400).json({
        success: false,
        message: "Member's branch is inactive."
      });
    }

    const email = member.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: `${member.firstName} ${member.lastName || ""}`.trim(),
      email,
      password: hashedPassword,
      role: "member",
      branchId: member.branchId
    });

    member.userId = user._id;

    try {
      await member.save();
    } catch (error) {
      await User.findByIdAndDelete(user._id);
      throw error;
    }

    await createAuditLog({
      req,
      action: "CREATE",
      entityType: "User",
      entityId: user._id,
      branchId: member.branchId,
      description: `Created portal account for member ${member.memberId}`,
      metadata: {
        memberId: member._id,
        memberCode: member.memberId,
        email: user.email,
        role: user.role
      }
    });

    return res.status(201).json({
      success: true,
      message: "Member login account created successfully.",
      account: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create member account.",
      error: error.message
    });
  }
};
