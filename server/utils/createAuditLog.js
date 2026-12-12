
import AuditLog from "../models/AuditLog.js";



const createAuditLog = async ({
  req,
  actorId = null,
  action,
  entityType,
  entityId = null,
  branchId = undefined,
  description = "",
  metadata = {}
}) => {
  try {
    const resolvedActorId = actorId || req.user?.userId;
    if (!resolvedActorId) return;

    await AuditLog.create({
      actorId: resolvedActorId,
      branchId: branchId !== undefined
        ? branchId
        : req.user?.branchId || null,
      action,
      entityType,
      entityId,
      description,
      metadata,
      ipAddress: req.ip || ""
    });
  } catch (error) {
    console.error("Audit log creation failed:", error.message);
  }
};

export default createAuditLog;
