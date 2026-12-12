import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Branch from "../models/Branch.js";
import createAuditLog from "../utils/createAuditLog.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from "../utils/generateTokens.js";

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || "strict",
  path: "/api/auth",
};

const refreshCookieOptions = {
  ...cookieOptions,
  maxAge: REFRESH_TOKEN_TTL_MS,
};

const buildUserPayload = async (user) => {
  const branch = user.branchId
    ? await Branch.findById(user.branchId).select("name branchCode").lean()
    : null;

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    branchId: user.branchId,
    branch,
  };
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    user.refreshTokenHash = hashToken(refreshToken);
    user.refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
    user.lastLoginAt = new Date();

    await user.save();
    res.cookie("refreshToken", refreshToken, refreshCookieOptions);

    await createAuditLog({
      req,
      actorId: user._id,
      action: "LOGIN",
      entityType: "User",
      entityId: user._id,
      branchId: user.branchId || null,
      description: `User ${user.email} logged in`,
      metadata: {
        role: user.role
      }
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: await buildUserPayload(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Refresh access token
export const refreshAccessToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing",
      });
    }

    const user = await User.findOne({
      refreshTokenHash: hashToken(token),
      refreshTokenExpiresAt: { $gt: new Date() },
    }).select("+refreshTokenHash +refreshTokenExpiresAt");

    if (!user || !user.isActive) {
      res.clearCookie("refreshToken", cookieOptions);

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh session",
      });
    }

    const newRefreshToken = generateRefreshToken();

    user.refreshTokenHash = hashToken(newRefreshToken);
    user.refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await user.save();

    const accessToken = generateAccessToken(user);

    res.cookie("refreshToken", newRefreshToken, refreshCookieOptions);

    return res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (error) {
    console.error("Refresh error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Logout
export const logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      const loggedOutUser = await User.findOneAndUpdate(
        { refreshTokenHash: hashToken(token) },
        { $unset: { refreshTokenHash: 1, refreshTokenExpiresAt: 1 } }
      );

      if (loggedOutUser) {
        await createAuditLog({
          req,
          actorId: loggedOutUser._id,
          action: "LOGOUT",
          entityType: "User",
          entityId: loggedOutUser._id,
          branchId: loggedOutUser.branchId || null,
          description: `User ${loggedOutUser.email} logged out`,
          metadata: {
            role: loggedOutUser.role
          }
        });
      }
    }

    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get current user
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "-password -refreshTokenHash -refreshTokenExpiresAt"
    );

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User account not available",
      });
    }

    return res.status(200).json({
      success: true,
      user: await buildUserPayload(user),
    });
  } catch (error) {
    console.error("Get current user error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile",
    });
  }
};
