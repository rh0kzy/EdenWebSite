// Client for the Eden WebSite API (Netlify Functions, backed by Supabase).
import { families, normalize, type Brand, type EventRecord, type Gender, type Perfume } from "./data";

const TOKEN_KEY = "eden_admin_token";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable (private mode) — session simply won't persist
  }
}

type PerfumeRow = {
  id: number;
  reference: string;
  name: string;
  brand_id: number | null;
  brand_name: string | null;
  gender: string | null;
  description: string | null;
  image_url: string | null;
  is_available: boolean | null;
  brands?: { id: number; name: string; logo_url: string | null } | null;
};
type BrandRow = { id: number; name: string; logo_url: string | null };
type ActivityRow = {
  id: number;
  entity_type: "perfume" | "brand";
  entity_id: number;
  entity_name: string;
  action_type: "create" | "update" | "delete";
  details?: unknown;
  created_at: string;
};
type Envelope<T> = {
  success: boolean;
  data: T;
  total?: number;
  error?: string;
  token?: string;
  username?: string;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiError("Network error. Check your connection and try again.", 0);
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success === false) {
    if (response.status === 401 && path !== "/api/auth/login") setToken(null);
    throw new ApiError(payload?.error || `Request failed (${response.status})`, response.status);
  }
  return payload as T;
}

/** Turn a stored path ("photos/Fragrances/x.avif") or URL into a browser-ready URL. */
export function photoUrl(raw?: string | null): string | undefined {
  if (raw === undefined || raw === null) return undefined;
  const value = String(raw).trim();
  if (!value) return undefined;
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
  return "/" + value.replace(/^\/+/, "").replace(/^(photos\/)+/, "photos/");
}

const toGender = (value: string | null): Gender =>
  families.includes(value as Gender) ? (value as Gender) : "Mixte";

function mapPerfume(row: PerfumeRow): Perfume {
  return {
    id: row.id,
    reference: String(row.reference),
    name: row.name,
    brand: row.brands?.name ?? row.brand_name ?? "",
    gender: toGender(row.gender),
    image: photoUrl(row.image_url),
    is_available: row.is_available !== false,
    description: row.description ?? undefined,
  };
}

const transparentBrandLogos: Record<string, string> = {
  "antonio banderas": "photos/Antonio Banderas-transparent.png",
  "ariana grande": "photos/Ariana Grande-transparent.png",
  "arte profumi": "photos/Arte Profumi-transparent.png",
  banafaa: "photos/Banafaa-transparent.png",
  cacharel: "photos/Cacharel-transparent.png",
  caron: "photos/Caron-transparent.png",
  denhil: "photos/Denhil-transparent.png",
  "dolce&gabanna": "photos/Dolce&Gabanna-transparent.png",
  dove: "photos/Dove.svg",
  etro: "photos/Etro-transparent.png",
  evaflor: "photos/Evaflor-transparent.png",
  "frederic malle": "photos/Frédéric Malle-transparent.png",
  "guy laroche": "photos/Guy Laroche-transparent.png",
  "issey miyake": "photos/Issey Miyake-transparent.png",
  kayali: "photos/Kayali-transparent.png",
  "lolita land": "photos/Lolita Land-transparent.png",
  mateu: "photos/Mateu-transparent.png",
  nasomatto: "photos/Nasomatto-transparent.png",
  nautica: "photos/Nautica-transparent.png",
  nicos: "photos/Nicos-transparent.png",
  nishane: "photos/Nishane-transparent.png",
  polo: "photos/Polo-transparent.png",
  repetto: "photos/Repetto-transparent.png",
  rochas: "photos/Rochas-transparent.png",
  "roger gallet": "photos/Roger Gallet-transparent.png",
  shalis: "photos/Shalis-transparent.png",
  "ted lapidus": "photos/Ted Lapidus-transparent.png",
  "yves de sistelle": "photos/Yves De Sistelle-transparent.png",
  "yves rocher": "photos/Yves Rocher-transparent.png",
};

function mapBrand(row: BrandRow): Brand {
  const transparentLogo = transparentBrandLogos[normalize(row.name)];
  return {
    id: row.id,
    name: row.name,
    logo: photoUrl(transparentLogo ?? row.logo_url),
  };
}

const actionLabel = (row: ActivityRow) => {
  const entity = row.entity_type === "brand" ? "Brand" : "Perfume";
  const verb =
    row.action_type === "create" ? "added" : row.action_type === "update" ? "edited" : "deleted";
  return `${entity} ${verb}`;
};

const perfumePayload = (p: Perfume) => ({
  reference: p.reference.trim(),
  name: p.name.trim(),
  brand: p.brand,
  gender: p.gender,
  description: p.description?.trim() || "",
  image: p.image?.trim() || "",
  is_available: p.is_available,
});

export async function fetchCatalog(): Promise<{ perfumes: Perfume[]; brands: Brand[] }> {
  const [perfumesResult, brandsResult] = await Promise.all([
    request<Envelope<PerfumeRow[]>>("/api/perfumes"),
    request<Envelope<BrandRow[]>>("/api/brands"),
  ]);
  return {
    perfumes: (perfumesResult.data || []).map(mapPerfume),
    brands: (brandsResult.data || []).map(mapBrand),
  };
}

export async function createPerfume(input: Perfume): Promise<Perfume> {
  const result = await request<Envelope<PerfumeRow>>("/api/perfumes", {
    method: "POST",
    body: JSON.stringify(perfumePayload(input)),
  });
  return mapPerfume(result.data);
}

export async function updatePerfume(id: number, input: Perfume): Promise<Perfume> {
  const result = await request<Envelope<PerfumeRow>>(`/api/perfumes/${id}`, {
    method: "PUT",
    body: JSON.stringify(perfumePayload(input)),
  });
  return mapPerfume(result.data);
}

export async function deletePerfume(id: number): Promise<void> {
  await request<{ success: boolean }>(`/api/perfumes/${id}`, { method: "DELETE" });
}

export async function createBrand(input: Brand): Promise<Brand> {
  const result = await request<Envelope<BrandRow>>("/api/brands", {
    method: "POST",
    body: JSON.stringify({ name: input.name.trim(), logo: input.logo?.trim() || "" }),
  });
  return mapBrand(result.data);
}

export async function updateBrand(id: number, input: Brand): Promise<Brand> {
  const result = await request<Envelope<BrandRow>>(`/api/brands/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name: input.name.trim(), logo: input.logo?.trim() || "" }),
  });
  return mapBrand(result.data);
}

export async function deleteBrand(id: number): Promise<void> {
  await request<{ success: boolean }>(`/api/brands/${id}`, { method: "DELETE" });
}

export async function fetchActivity(): Promise<EventRecord[]> {
  const result = await request<Envelope<ActivityRow[]>>("/api/activity");
  return (result.data || []).map((row) => ({
    date: new Date(row.created_at),
    action: actionLabel(row),
    item: row.entity_name,
  }));
}

export async function login(
  username: string,
  password: string,
): Promise<{ token: string; username: string }> {
  const result = await request<Envelope<null>>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  if (!result.token) throw new ApiError("Login failed.", 500);
  setToken(result.token);
  return { token: result.token, username: result.username || username };
}

export async function verifySession(): Promise<boolean> {
  if (!getToken()) return false;
  try {
    const result = await request<{ success: boolean; username: string }>("/api/auth/verify");
    return result.success === true;
  } catch {
    return false;
  }
}

export async function logout(): Promise<void> {
  try {
    await request<{ success: boolean }>("/api/auth/logout", { method: "POST" });
  } catch {
    // the local token is cleared regardless
  }
  setToken(null);
}
