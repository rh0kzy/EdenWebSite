import { applyCors } from "./_lib/http.js";
import { createAdminClient } from "./_lib/supabase.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  try {
    const supabase = createAdminClient();
    const { count, error } = await supabase
      .from("perfumes")
      .select("id", { count: "exact", head: true });
    if (error) throw error;
    res.status(200).json({ success: true, database: "ok", perfumes: count ?? 0 });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Database check failed",
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
