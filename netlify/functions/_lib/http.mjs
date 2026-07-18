export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

export function methodNotAllowed() {
  return json({ error: "Méthode non autorisée." }, 405);
}

export function cleanText(value, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    throw new Error("Corps JSON invalide.");
  }
}
