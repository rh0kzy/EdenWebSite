import { applyCors, methodNotAllowed, readBody } from "../_lib/http.js";
import { checkCredentials, createToken } from "../_lib/auth.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return methodNotAllowed(res);

  const body = readBody(req);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!username || !password) {
    res.status(400).json({ success: false, error: "Username and password are required." });
    return;
  }
  if (!checkCredentials(username, password)) {
    res.status(401).json({ success: false, error: "Invalid credentials" });
    return;
  }

  res.status(200).json({
    success: true,
    token: createToken(username),
    username,
    message: "Login successful",
  });
}
