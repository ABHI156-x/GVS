
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      branchId: decoded.branchId,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};


// ROLE-BASED ACCESS
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};


// BRANCH ACCESS
export const authorizeBranch = (req, res, next) => {
  const requestedBranchId = req.params.branchId;

  if (
    requestedBranchId &&
    !mongoose.Types.ObjectId.isValid(requestedBranchId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid branch ID",
    });
  }

  if (req.user.role === "super_admin") {
    req.branchId = requestedBranchId || null;
    return next();
  }

  const assignedBranchId = req.user.branchId;

  if (!assignedBranchId) {
    return res.status(403).json({
      success: false,
      message: "No branch assigned to this account"
    });
  }

  if (
    requestedBranchId &&
    requestedBranchId !== assignedBranchId.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: "Access denied for this branch"
    });
  }

  req.branchId = assignedBranchId;

  next();
};
