import Stripe from "stripe";
import { json } from "./_lib/http.mjs";
import { getOrder, getSessionMapping } from "./_lib/store.mjs";

export default async (req) => {
  try {
    const sessionId = new URL(req.url).searchParams.get("session_id") || "";
    if (!sessionId.startsWith("cs_")) return json({ error: "Session Stripe invalide." }, 400);

    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) return json({ error: "Stripe non configuré." }, 503);

    const stripe = new Stripe(secret);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const mapping = await getSessionMapping(sessionId);
    const order = mapping?.orderId ? await getOrder(mapping.orderId) : null;

    return json({
      paid: session.payment_status === "paid",
      orderNumber: order?.orderNumber || mapping?.orderNumber || null,
      printed: Boolean(order?.printed),
      kitchenStatus: order?.kitchenStatus || null
    });
  } catch (error) {
    return json({ error: error.message }, 400);
  }
};

export const config = { path: "/api/session-status" };
