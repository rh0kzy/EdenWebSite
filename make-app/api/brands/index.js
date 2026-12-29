import { createAdminClient } from "../_lib/supabase.js";
import { applyCors, methodNotAllowed, readBody, serverError } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { logActivity } from "../_lib/activity.js";
import { validateBrand } from "../_lib/catalog.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method === "GET") return list(req, res);
  if (req.method === "POST") return create(req, res);
  return methodNotAllowed(res);
}

async function list(req, res) {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from("brands").select("*").order("name", { ascending: true });
    if (error) throw error;
    res.status(200).json({ success: true, data: data || [], total: data?.length ?? 0 });
  } catch (error) {
    serverError(res, error, "Failed to fetch brands");
  }
}

async function create(req, res) {
  if (!requireAdmin(req, res)) return;
  try {
    const supabase = createAdminClient();
    const body = readBody(req);
    const validated = validateBrand(body);
    if (validated.error) {
      res.status(400).json({ success: false, error: validated.error });
      return;
    }

    const { data: duplicate } = await supabase
      .from("brands")
      .select("id")
      .ilike("name", validated.value.name)
      .limit(1);
    if (duplicate?.length) {
      res.status(409).json({ success: false, error: "This brand already exists." });
      return;
    }

    const { data, error } = await supabase
      .from("brands")
      .insert([validated.value])
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        res.status(409).json({ success: false, error: "This brand already exists." });
        return;
      }
      throw error;
    }

    await logActivity(supabase, req, {
      entityType: "brand",
      entityId: data.id,
      entityName: data.name,
      actionType: "create",
      details: { after: data },
    });

    res.status(201).json({ success: true, data });
  } catch (error) {
    serverError(res, error, "Failed to create brand");
  }
}
