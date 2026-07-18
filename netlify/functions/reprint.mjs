import { requireAdmin } from "./_lib/auth.mjs";
import { json, methodNotAllowed, readJson } from "./_lib/http.mjs";
import { getOrder } from "./_lib/store.mjs";
import { printOrder } from "./_lib/printnode.mjs";

export default async (req) => {
  if (req.method !== "POST") return methodNotAllowed();
  const auth = requireAdmin(req);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  try {
    const { orderId } = await readJson(req);
    const order = await getOrder(orderId);
    if (!order) return json({ error: "Commande introuvable." }, 404);
    const result = await printOrder(order, { force: true });
    return json({ ok: true, result });
  } catch (error) {
    console.error(error);
    return json({ error: error.message }, 500);
  }
};

export const config = { path: "/api/reprint" };
