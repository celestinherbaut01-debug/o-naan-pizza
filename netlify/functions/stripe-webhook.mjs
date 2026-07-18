import Stripe from "stripe";
import crypto from "node:crypto";
import { json, methodNotAllowed } from "./_lib/http.mjs";
import {
  getPending,
  getSessionMapping,
  saveOrder,
  saveSessionMapping
} from "./_lib/store.mjs";
import { printOrder } from "./_lib/printnode.mjs";

export default async (req) => {
  if (req.method !== "POST") return methodNotAllowed();

  const secret = process.env.STRIPE_SECRET_KEY;
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !endpointSecret) {
    return json({ error: "Configuration Stripe incomplète." }, 503);
  }

  const stripe = new Stripe(secret);
  const signature = req.headers.get("stripe-signature");
  const rawBody = await req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, endpointSecret);
  } catch (error) {
    console.error("Signature Stripe invalide", error);
    return new Response(`Webhook Error: ${error.message}`, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    try {
      await fulfillSession(event.data.object);
    } catch (error) {
      console.error("Fulfillment error", error);
      return json({ error: error.message }, 500);
    }
  }

  return json({ received: true });
};

async function fulfillSession(session) {
  if (session.payment_status !== "paid") return;

  const existing = await getSessionMapping(session.id);
  if (existing?.orderId) return;

  const pendingId = session.metadata?.pending_id || session.client_reference_id;
  const pending = await getPending(pendingId);
  if (!pending) throw new Error(`Commande en attente introuvable : ${pendingId}`);

  const id = crypto.randomUUID();
  const datePart = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  const short = Math.floor(1000 + Math.random() * 9000);
  const order = {
    ...pending,
    id,
    orderNumber: `ON-${datePart}-${short}`,
    createdAt: new Date().toISOString(),
    paymentStatus: "paid",
    kitchenStatus: "new",
    stripeSessionId: session.id,
    stripePaymentIntentId: session.payment_intent || null,
    paidAmountCents: session.amount_total || pending.totalCents,
    printed: false,
    printError: null
  };

  await saveOrder(order);
  await saveSessionMapping(session.id, { orderId: id, orderNumber: order.orderNumber });

  try {
    const result = await printOrder(order);
    order.printed = !result.skipped;
    order.printJobId = result.printJobId || null;
  } catch (error) {
    order.printError = error.message;
    console.error("PrintNode error", error);
  }
  await saveOrder(order);
}

export const config = { path: "/api/stripe-webhook" };
