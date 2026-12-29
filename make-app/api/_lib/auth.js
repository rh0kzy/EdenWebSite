import crypto from "node:crypto";
import bcrypt from "bcryptjs";

// Same defaults as the legacy Express admin (backend/controllers/authController.js)
// and the Netlify Functions, overridable through environment variables.
const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD_HASH = "$2a$10$aeaE2xjelcNBC.ar4mstXuK.QF8egdIlnjwfoej4wlGtlIRYQfUpq";
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export const adminUsername = () => process.env.ADMIN_USERNAME || DEFAULT_USERNAME;
export const adminPasswordHash = () => process.env.ADMIN_PASSWORD_HASH || DEFAULT_PASSWORD_HASH;
const sessionSecret = () => process.env.ADMIN_SESSION_SECRET || adminPasswordHash();

function sign(payload) {
  return crypto.createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function checkCredentials(username, password) {
  if (typeof username !== "string" || typeof password !== "string") return false;
  if (username !== adminUsername()) return false;
  try {
    return bcrypt.compareSync(password, adminPasswordHash());
  } catch {
    return false;
  }
}

export function createToken(username) {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ sub: username, iat: now, exp: now + TOKEN_TTL_MS }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (typeof token !== "string") return null;
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof session?.exp !== "number" || Date.now() > session.exp) return null;
    if (session.sub !== adminUsername()) return null;
    return session;
  } catch {
    return null;
  }
}

export function bearerToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) return null;
  return header.slice(7).trim() || null;
}

/** Returns the session, or responds 401 and returns null. */
export function requireAdmin(req, res) {
  const session = verifyToken(bearerToken(req));
  if (!session) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return null;
  }
  return session;
}
