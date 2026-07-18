import { requireAdmin } from "./_lib/auth.mjs";
import { json, methodNotAllowed } from "./_lib/http.mjs";
import { listOrders } from "./_lib/store.mjs";

export default async (req) => {
  if (req.method !== "GET") return methodNotAllowed();
  const auth = requireAdmin(req);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  try {
    const orders = await listOrders(150);
    return json({ orders });
  } catch (error) {
    console.error(error);
    return json({ error: error.message }, 500);
  }
};

export const config = { path: "/api/orders" };
