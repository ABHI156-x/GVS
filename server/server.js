import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";

import { startSubscriptionStatusJob } from "./utils/subscriptionStatusJob.js";
import authRoutes from "./routes/authRoutes.js";
import branchRoutes from "./routes/branchRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import membershipPlanRoutes from "./routes/membershipPlanRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import branchTransferRoutes from "./routes/branchTransferRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import memberPortalRoutes from "./routes/memberPortalRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import auditLogRoutes from "./routes/auditLogRoutes.js";
import { apiLimiter } from "./middleware/rateLimiters.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const requiredEnvVars = [
  "MONGO_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "CLIENT_URL",
];

for (const envKey of requiredEnvVars) {
  if (!process.env[envKey]) {
    console.error(`Missing required environment variable: ${envKey}`);
    process.exit(1);
  }
}
const secretKeys = [
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET"
];

for (const secretKey of secretKeys) {
  const secret = process.env[secretKey];

  if (typeof secret !== "string" || secret.length < 32) {
    console.error(
      `${secretKey} must contain at least 32 characters.`
    );
    process.exit(1);
  }
}

const allowedOrigins = process.env.CLIENT_URL.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

// Trust first proxy (needed for accurate rate-limiting behind reverse proxies)
app.set("trust proxy", 1);

app.disable("x-powered-by");
app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
        const error = new Error("Origin not allowed by CORS");
        error.statusCode = 403;
        return callback(error);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "GVS Fitness Management API is running",
  });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/membership-plans", membershipPlanRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/branch-transfers", branchTransferRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/member-portal", memberPortalRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/audit-logs", auditLogRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    startSubscriptionStatusJob();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
