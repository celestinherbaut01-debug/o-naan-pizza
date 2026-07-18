import { requireAdmin } from "./_lib/auth.mjs";
import { json, methodNotAllowed, readJson } from "./_lib/http.mjs";
import { getOrder, saveOrder } from "./_lib/store.mjs";

const ALLOWED = new Set(["new", "accepted", "preparing", "ready", "completed", "cancelled"]);

export default async (req) => {
  if (req.method !== "POST") return methodNotAllowed();
  const auth = requireAdmin(req);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  try {
    const { orderId, status } = await readJson(req);
    if (!ALLOWED.has(status)) return json({ error: "Statut invalide." }, 400);
    const order = await getOrder(orderId);
    if (!order) return json({ error: "Commande introuvable." }, 404);

    order.kitchenStatus = status;
    order.updatedAt = new Date().toISOString();
    await saveOrder(order);
    return json({ ok: true, order });
  } catch (error) {
    return json({ error: error.message }, 400);
  }
};

export const config = { path: "/api/order-status" };
