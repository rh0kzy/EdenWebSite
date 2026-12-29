import { createAdminClient } from "../_lib/supabase.js";
import { applyCors, methodNotAllowed, readBody, serverError } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { logActivity } from "../_lib/activity.js";
import { resolveBrand, validatePerfume } from "../_lib/catalog.js";

const SELECT = "*, brands(id, name, logo_url)";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method === "GET") return list(req, res);
  if (req.method === "POST") return create(req, res);
  return methodNotAllowed(res);
}

async function list(req, res) {
  try {
    const supabase = createAdminClient();
    const { search, brand, gender, page, limit } = req.query || {};

    let query = supabase.from("perfumes").select(SELECT, { count: "exact" });
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,brand_name.ilike.%${search}%,reference.ilike.%${search}%`,
      );
    }
    if (brand) query = query.eq("brand_name", brand);
    if (gender) query = query.eq("gender", gender);
    query = query.order("reference", { ascending: true });

    if (limit) {
      const size = Math.min(Math.max(Number.parseInt(limit, 10) || 100, 1), 1000);
      const currentPage = Math.max(Number.parseInt(page, 10) || 1, 1);
      const offset = (currentPage - 1) * size;
      query = query.range(offset, offset + size - 1);
    }

    const { data, error, count } = await query;
    if (error) throw error;

    res.status(200).json({
      success: true,
      data: data || [],
      total: count ?? data?.length ?? 0,
    });
  } catch (error) {
    serverError(res, error, "Failed to fetch perfumes");
  }
}

async function create(req, res) {
  if (!requireAdmin(req, res)) return;
  try {
    const supabase = createAdminClient();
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
      .insert([{ ...validated.value, ...brand }])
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
      actionType: "create",
      details: { after: data },
    });

    res.status(201).json({ success: true, data });
  } catch (error) {
    serverError(res, error, "Failed to create perfume");
  }
}
