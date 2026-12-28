import { applyCors, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return methodNotAllowed(res);
  res.status(200).json({ success: true, message: "Logout successful" });
}
