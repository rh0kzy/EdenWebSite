/**
 * Insert an entry into the Supabase `activity_log` table.
 * Mirrors backend/utils/activityLogger.js (entity_type, action_type, details, …).
 * Logging failures never break the main operation.
 */
export async function logActivity(
  supabase,
  req,
  { entityType, entityId, entityName, actionType, details = {} },
) {
  try {
    const forwarded = req.headers?.["x-forwarded-for"];
    const firstForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded;
    const ipAddress =
      (typeof firstForwarded === "string" ? firstForwarded.split(",")[0].trim() : "") ||
      req.socket?.remoteAddress ||
      null;

    const entry = {
      entity_type: entityType,
      entity_id: Number(entityId),
      entity_name: entityName,
      action_type: actionType,
      details,
      user_info: {
        method: req.method,
        url: req.url,
        timestamp: new Date().toISOString(),
      },
      ip_address: ipAddress,
      user_agent: req.headers?.["user-agent"] || null,
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("activity_log").insert(entry);
    if (error) console.error("Failed to log activity:", error.message);
  } catch (error) {
    console.error("Error in logActivity:", error);
  }
}
