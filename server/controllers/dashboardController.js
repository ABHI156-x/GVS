
import mongoose from "mongoose";
import Branch from "../models/Branch.js";
import Member from "../models/Member.js";
import Attendance from "../models/Attendance.js";
import Subscription from "../models/Subscription.js";
import Payment from "../models/Payment.js";

export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();

    // Start and end of today using the server's local timezone.
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const tomorrow = new Date(todayStart);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const expiryLimit = new Date(now);
    expiryLimit.setDate(expiryLimit.getDate() + 7);

    const branchFilter = {};

    if (req.user.role !== "super_admin") {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: "Your account is not assigned to a branch."
        });
      }

      branchFilter.branchId = new mongoose.Types.ObjectId(
        req.user.branchId
      );
    } else if (req.query.branchId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.branchId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid branch ID."
        });
      }

      branchFilter.branchId = new mongoose.Types.ObjectId(
        req.query.branchId
      );
    }

    const [
      totalMembers,
      activeMembers,
      inactiveMembers,
      todayAttendance,
      activeSubscriptions,
      expiringSubscriptions,
      pendingSubscriptions,
      totalRevenueResult,
      todayRevenueResult,
      monthRevenueResult,
      branches
    ] = await Promise.all([
      Member.countDocuments(branchFilter),

      Member.countDocuments({
        ...branchFilter,
        status: "active"
      }),

      Member.countDocuments({
        ...branchFilter,
        status: { $in: ["inactive", "suspended"] }
      }),

      Attendance.countDocuments({
        ...branchFilter,
        entryAt: {
          $gte: todayStart,
          $lt: tomorrow
        }
      }),

      Subscription.countDocuments({
        ...branchFilter,
        paymentStatus: "paid",
        status: { $in: ["active", "scheduled"] },
        startDate: { $lte: now },
        endDate: { $gte: now }
      }),

      Subscription.countDocuments({
        ...branchFilter,
        paymentStatus: "paid",
        status: { $in: ["active", "scheduled"] },
        endDate: {
          $gte: now,
          $lte: expiryLimit
        }
      }),

      Subscription.countDocuments({
        ...branchFilter,
        paymentStatus: "pending"
      }),

      Payment.aggregate([
        {
          $match: {
            ...branchFilter,
            status: "completed"
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ]),

      Payment.aggregate([
        {
          $match: {
            ...branchFilter,
            status: "completed",
            paidAt: {
              $gte: todayStart,
              $lt: tomorrow
            }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ]),

      Payment.aggregate([
        {
          $match: {
            ...branchFilter,
            status: "completed",
            paidAt: {
              $gte: monthStart,
              $lt: tomorrow
            }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ]),

      req.user.role === "super_admin"
        ? Branch.find(
            branchFilter.branchId
              ? { _id: branchFilter.branchId }
              : {}
          ).select("name branchCode status")
        : Promise.resolve([])
    ]);

    const revenue = {
      total: totalRevenueResult[0]?.total || 0,
      today: todayRevenueResult[0]?.total || 0,
      thisMonth: monthRevenueResult[0]?.total || 0
    };

    let branchStats = [];

    if (req.user.role === "super_admin") {
      branchStats = await Promise.all(
        branches.map(async (branch) => {
          const filter = { branchId: branch._id };

          const [
            members,
            active,
            attendance,
            revenueResult
          ] = await Promise.all([
            Member.countDocuments(filter),

            Member.countDocuments({
              ...filter,
              status: "active"
            }),

            Attendance.countDocuments({
              ...filter,
              entryAt: {
                $gte: todayStart,
                $lt: tomorrow
              }
            }),

            Payment.aggregate([
              {
                $match: {
                  ...filter,
                  status: "completed"
                }
              },
              {
                $group: {
                  _id: null,
                  total: { $sum: "$amount" }
                }
              }
            ])
          ]);

          return {
            branchId: branch._id,
            branchName: branch.name,
            branchCode: branch.branchCode,
            status: branch.status,
            totalMembers: members,
            activeMembers: active,
            todayAttendance: attendance,
            totalRevenue: revenueResult[0]?.total || 0
          };
        })
      );
    }

    const dashboard = {
      totalMembers,
      activeMembers,
      inactiveMembers,
      todayAttendance,
      activeSubscriptions,
      expiringSubscriptionsWithin7Days: expiringSubscriptions,
      pendingSubscriptions
    };

    if (req.user.role !== "trainer") {
      dashboard.revenue = revenue;
    }

    return res.status(200).json({
      success: true,
      dashboard,
      branchStats
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
      error: error.message
    });
  }
};
