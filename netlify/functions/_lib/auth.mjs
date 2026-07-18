import crypto from "node:crypto";

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

export function requireAdmin(req) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) {
    return { ok: false, status: 503, error: "ADMIN_TOKEN n’est pas configuré." };
  }

  const headerToken = req.headers.get("x-admin-token");
  const authorization = req.headers.get("authorization") || "";
  const bearerToken = authorization.toLowerCase().startsWith("bearer ")
    ? authorization.slice(7).trim()
    : "";

  const supplied = headerToken || bearerToken;
  if (!safeEqual(supplied, expected)) {
    return { ok: false, status: 401, error: "Accès refusé." };
  }

  return { ok: true };
}
