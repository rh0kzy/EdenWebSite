export const GENDERS = ["Men", "Women", "Mixte"];

/**
 * Normalise a stored image path ("photos/Fragrances/x.avif") or a full URL.
 * The database stores paths relative to the site root without a leading slash.
 */
export function normalizeImageUrl(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith("data:")) return trimmed;
  return trimmed.replace(/^\/+/, "").replace(/^(photos\/)+/, "photos/");
}

/** Resolve a brand name to its brands row. Returns null when the brand does not exist. */
export async function resolveBrand(supabase, brandName) {
  const name = typeof brandName === "string" ? brandName.trim() : "";
  if (!name) return { brand_id: null, brand_name: null };
  const { data, error } = await supabase
    .from("brands")
    .select("id, name")
    .eq("name", name)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { brand_id: data.id, brand_name: data.name };
}

export function validatePerfume(body) {
  const reference = String(body?.reference ?? "").trim();
  const name = String(body?.name ?? "").trim();
  const gender = body?.gender;
  if (!/^\d{4}$/.test(reference)) return { error: "Reference must be four digits (e.g. 4308)." };
  if (!name) return { error: "Name is required." };
  if (name.length > 200) return { error: "Name is too long (200 characters max)." };
  if (!GENDERS.includes(gender)) return { error: "Family must be Women, Men or Mixte." };
  return {
    value: {
      reference,
      name,
      gender,
      description: body?.description ? String(body.description).trim() : null,
      image_url: normalizeImageUrl(body?.image ?? body?.image_url),
      is_available: body?.is_available !== false,
    },
  };
}

export function validateBrand(body) {
  const name = String(body?.name ?? "").trim();
  if (!name) return { error: "Brand name is required." };
  if (name.length > 100) return { error: "Brand name is too long (100 characters max)." };
  return { value: { name, logo_url: normalizeImageUrl(body?.logo ?? body?.logo_url) } };
}

export function parseId(value) {
  const id = Number.parseInt(String(value ?? ""), 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}
