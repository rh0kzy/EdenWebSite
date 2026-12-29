import { applyCors, methodNotAllowed } from "../_lib/http.js";
import { bearerToken, verifyToken } from "../_lib/auth.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return methodNotAllowed(res);

  const session = verifyToken(bearerToken(req));
  if (!session) {
    res.status(401).json({ success: false, error: "Invalid or expired token" });
    return;
  }
  res.status(200).json({ success: true, username: session.sub });
}
