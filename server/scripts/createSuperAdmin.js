
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const createSuperAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Admin environment variables are missing.");
    }

    if (password.length < 12) {
      throw new Error("Password must be at least 12 characters.");
    }

    await connectDB();

    const existingAdmin = await User.findOne({
      role: "super_admin"
    });

    if (existingAdmin) {
      throw new Error("A Super Admin already exists.");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("This email is already registered.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "super_admin",
      branchId: null,
      isActive: true
    });

    console.log("Super Admin created successfully!");
    console.log("Admin ID:", admin._id);
    console.log("Email:", admin.email);

  } catch (error) {
    console.error("Setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createSuperAdmin();
