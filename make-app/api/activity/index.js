import { createAdminClient } from "../_lib/supabase.js";
import { applyCors, methodNotAllowed, serverError } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return methodNotAllowed(res);
  if (!requireAdmin(req, res)) return;

  try {
    const supabase = createAdminClient();
    const limit = Math.min(Math.max(Number.parseInt(req.query?.limit, 10) || 200, 1), 1000);
    const { data, error } = await supabase
      .from("activity_log")
      .select("id, entity_type, entity_id, entity_name, action_type, details, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    res.status(200).json({ success: true, data: data || [] });
  } catch (error) {
    serverError(res, error, "Failed to fetch activity");
  }
}
