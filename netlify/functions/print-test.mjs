import { requireAdmin } from "./_lib/auth.mjs";
import { json, methodNotAllowed } from "./_lib/http.mjs";
import { printOrder } from "./_lib/printnode.mjs";

export default async (req) => {
  if (req.method !== "POST") return methodNotAllowed();
  const auth = requireAdmin(req);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  const order = {
    id: `test-${Date.now()}`,
    orderNumber: "ON-TEST",
    createdAt: new Date().toISOString(),
    customer: {
      name: "TEST IMPRIMANTE",
      phone: "03 51 09 27 49",
      mode: "À emporter",
      requestedTime: "Dès que possible",
      note: "Ce ticket confirme la connexion PrintNode."
    },
    items: [{
      name: "Tacos XL test",
      quantity: 1,
      totalCents: 1290,
      config: { meats: ["Steak", "Tenders", "Kebab"], sauce: "Algérienne", extras: [{ name: "Cheddar" }], drink: "" }
    }],
    totalCents: 1290
  };

  try {
    const result = await printOrder(order, { force: true });
    return json({ ok: true, result, message: "Ticket test envoyé à PrintNode." });
  } catch (error) {
    console.error(error);
    return json({ error: error.message }, 500);
  }
};

export const config = { path: "/api/print-test" };
