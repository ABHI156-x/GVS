import Subscription from "../models/Subscription.js";

export const syncSubscriptionStatuses = async () => {
  const now = new Date();

  // Expire memberships whose inclusive end date has passed.
  const expiredResult = await Subscription.updateMany(
    {
      status: { $in: ["active", "scheduled"] },
      endDate: { $lt: now }
    },
    {
      $set: { status: "expired" }
    }
  );

  // Activate scheduled memberships that are currently valid.
  const activatedResult = await Subscription.updateMany(
    {
      status: "scheduled",
      startDate: { $lte: now },
      endDate: { $gte: now }
    },
    {
      $set: { status: "active" }
    }
  );

  return {
    expired: expiredResult.modifiedCount,
    activated: activatedResult.modifiedCount
  };
};

export const startSubscriptionStatusJob = () => {
  const runJob = async () => {
    try {
      const result = await syncSubscriptionStatuses();

      console.log("Subscription status sync completed:", result);
    } catch (error) {
      console.error("Subscription status sync failed:", error);
    }
  };

  // Run once when the server starts.
  runJob();

  // Repeat every hour.
  const interval = setInterval(runJob, 60 * 60 * 1000);

  // Do not keep the Node.js process alive just for this timer.
  interval.unref();

  return interval;
};