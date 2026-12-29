import { createAdminClient } from "../_lib/supabase.js";
import { applyCors, methodNotAllowed, readBody, serverError } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { logActivity } from "../_lib/activity.js";
import { parseId, validateBrand } from "../_lib/catalog.js";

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
    res.status(400).json({ success: false, error: "Invalid brand id." });
    return;
  }
  try {
    const supabase = createAdminClient();
    const { data: existing, error: existingError } = await supabase
      .from("brands")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (existingError) throw existingError;
    if (!existing) {
      res.status(404).json({ success: false, error: "Brand not found." });
      return;
    }

    const validated = validateBrand(readBody(req));
    if (validated.error) {
      res.status(400).json({ success: false, error: validated.error });
      return;
    }

    const { data: duplicate } = await supabase
      .from("brands")
      .select("id")
      .ilike("name", validated.value.name)
      .neq("id", id)
      .limit(1);
    if (duplicate?.length) {
      res.status(409).json({ success: false, error: "This brand already exists." });
      return;
    }

    const { data, error } = await supabase
      .from("brands")
      .update(validated.value)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        res.status(409).json({ success: false, error: "This brand already exists." });
        return;
      }
      throw error;
    }

    // Keep the denormalised brand_name column on perfumes in sync when renaming.
    if (existing.name !== data.name) {
      const { error: syncError } = await supabase
        .from("perfumes")
        .update({ brand_name: data.name })
        .eq("brand_id", id);
      if (syncError) console.error("Failed to sync perfume brand_name:", syncError.message);
    }

    await logActivity(supabase, req, {
      entityType: "brand",
      entityId: data.id,
      entityName: data.name,
      actionType: "update",
      details: { before: existing, after: data },
    });

    res.status(200).json({ success: true, data });
  } catch (error) {
    serverError(res, error, "Failed to update brand");
  }
}

async function remove(req, res) {
  if (!requireAdmin(req, res)) return;
  const id = parseId(req.query?.id);
  if (!id) {
    res.status(400).json({ success: false, error: "Invalid brand id." });
    return;
  }
  try {
    const supabase = createAdminClient();
    const { data: existing, error: existingError } = await supabase
      .from("brands")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (existingError) throw existingError;
    if (!existing) {
      res.status(404).json({ success: false, error: "Brand not found." });
      return;
    }

    // Detach the perfumes first (the foreign key would only clear brand_id, leaving brand_name).
    const { error: detachError } = await supabase
      .from("perfumes")
      .update({ brand_id: null, brand_name: null })
      .eq("brand_id", id);
    if (detachError) throw detachError;

    const { error } = await supabase.from("brands").delete().eq("id", id);
    if (error) throw error;

    await logActivity(supabase, req, {
      entityType: "brand",
      entityId: existing.id,
      entityName: existing.name,
      actionType: "delete",
      details: { before: existing },
    });

    res.status(200).json({ success: true });
  } catch (error) {
    serverError(res, error, "Failed to delete brand");
  }
}
