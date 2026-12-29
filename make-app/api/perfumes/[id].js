import { createAdminClient } from "../_lib/supabase.js";
import { applyCors, methodNotAllowed, readBody, serverError } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { logActivity } from "../_lib/activity.js";
import { parseId, resolveBrand, validatePerfume } from "../_lib/catalog.js";

const SELECT = "*, brands(id, name, logo_url)";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method === "PUT" || req.method === "PATCH") return update(req, res);
  if (req.method === "DELETE") return remove(req, res);
  return methodNotAllowed(res);
}

async function update(req, res) {
  if (!requireAdmin(req, res)) return;
  const id = parseId(req.query?.id);
  if (!id) {
    res.status(400).json({ success: false, error: "Invalid perfume id." });
    return;
  }
  try {
    const supabase = createAdminClient();
    const { data: existing, error: existingError } = await supabase
      .from("perfumes")
      .select(SELECT)
      .eq("id", id)
      .maybeSingle();
    if (existingError) throw existingError;
    if (!existing) {
      res.status(404).json({ success: false, error: "Perfume not found." });
      return;
    }

    const body = readBody(req);
    const validated = validatePerfume(body);
    if (validated.error) {
      res.status(400).json({ success: false, error: validated.error });
      return;
    }
    const brand = await resolveBrand(supabase, body.brand);
    if (!brand) {
      res.status(400).json({ success: false, error: "Unknown brand. Add the brand first." });
      return;
    }

    const { data, error } = await supabase
      .from("perfumes")
      .update({ ...validated.value, ...brand })
      .eq("id", id)
      .select(SELECT)
      .single();

    if (error) {
      if (error.code === "23505") {
        res.status(409).json({ success: false, error: "This reference is already used." });
        return;
      }
      throw error;
    }

    await logActivity(supabase, req, {
      entityType: "perfume",
      entityId: data.id,
      entityName: data.name,
      actionType: "update",
      details: { before: existing, after: data },
    });

    res.status(200).json({ success: true, data });
  } catch (error) {
    serverError(res, error, "Failed to update perfume");
  }
}

async function remove(req, res) {
  if (!requireAdmin(req, res)) return;
  const id = parseId(req.query?.id);
  if (!id) {
    res.status(400).json({ success: false, error: "Invalid perfume id." });
    return;
  }
  try {
    const supabase = createAdminClient();
    const { data: existing, error: existingError } = await supabase
      .from("perfumes")
      .select(SELECT)
      .eq("id", id)
      .maybeSingle();
    if (existingError) throw existingError;
    if (!existing) {
      res.status(404).json({ success: false, error: "Perfume not found." });
      return;
    }

    const { error } = await supabase.from("perfumes").delete().eq("id", id);
    if (error) throw error;

    await logActivity(supabase, req, {
      entityType: "perfume",
      entityId: existing.id,
      entityName: existing.name,
      actionType: "delete",
      details: { before: existing },
    });

    res.status(200).json({ success: true });
  } catch (error) {
    serverError(res, error, "Failed to delete perfume");
  }
}
