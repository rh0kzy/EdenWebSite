import healthHandler from "../../make-app/api/health.js";
import perfumesIndexHandler from "../../make-app/api/perfumes/index.js";
import perfumesIdHandler from "../../make-app/api/perfumes/[id].js";
import brandsIndexHandler from "../../make-app/api/brands/index.js";
import brandsIdHandler from "../../make-app/api/brands/[id].js";
import activityHandler from "../../make-app/api/activity/index.js";
import authLoginHandler from "../../make-app/api/auth/login.js";
import authVerifyHandler from "../../make-app/api/auth/verify.js";
import authLogoutHandler from "../../make-app/api/auth/logout.js";

function resolveRoute(subpath) {
  const clean = subpath.replace(/^\/+|\/+$/g, "");
  if (clean === "health") return { handler: healthHandler, params: {} };
  if (clean === "perfumes") return { handler: perfumesIndexHandler, params: {} };
  if (clean === "brands") return { handler: brandsIndexHandler, params: {} };
  if (clean === "activity") return { handler: activityHandler, params: {} };
  if (clean === "auth/login") return { handler: authLoginHandler, params: {} };
  if (clean === "auth/verify") return { handler: authVerifyHandler, params: {} };
  if (clean === "auth/logout") return { handler: authLogoutHandler, params: {} };

  const perfumeMatch = clean.match(/^perfumes\/([^/]+)$/);
  if (perfumeMatch) {
    return { handler: perfumesIdHandler, params: { id: decodeURIComponent(perfumeMatch[1]) } };
  }

  const brandMatch = clean.match(/^brands\/([^/]+)$/);
  if (brandMatch) {
    return { handler: brandsIdHandler, params: { id: decodeURIComponent(brandMatch[1]) } };
  }

  return null;
}

export async function handler(event) {
  const rawPath = event.path || "/";
  const subpath = rawPath.replace(/^\/(?:\.netlify\/functions\/api|api)(?:\/|$)/, "");
  const route = resolveRoute(subpath);

  const responseHeaders = {};
  let statusCode = 200;
  let body = "";

  const res = {
    setHeader(name, value) {
      responseHeaders[name] = value;
    },
    status(code) {
      statusCode = code;
      return res;
    },
    json(data) {
      if (!responseHeaders["Content-Type"] && !responseHeaders["content-type"]) {
        responseHeaders["Content-Type"] = "application/json; charset=utf-8";
      }
      body = JSON.stringify(data);
      return res;
    },
    end(chunk = "") {
      if (chunk) body = typeof chunk === "string" ? chunk : String(chunk);
      return res;
    },
  };

  if (!route) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return {
      statusCode: 404,
      headers: responseHeaders,
      body: JSON.stringify({ success: false, error: "Not found" }),
    };
  }

  const rawBody =
    event.body && event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body || "";

  const req = {
    method: event.httpMethod || "GET",
    headers: event.headers || {},
    query: { ...(event.queryStringParameters || {}), ...route.params },
    body: rawBody,
  };

  await route.handler(req, res);

  return {
    statusCode,
    headers: responseHeaders,
    body,
  };
}
