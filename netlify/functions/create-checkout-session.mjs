import Stripe from "stripe";
import crypto from "node:crypto";
import { validateAndPriceCart } from "./_lib/catalog.mjs";
import { cleanText, json, methodNotAllowed, readJson } from "./_lib/http.mjs";
import { savePending } from "./_lib/store.mjs";

export default async (req) => {
  if (req.method !== "POST") return methodNotAllowed();

  try {
    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) return json({ error: "STRIPE_SECRET_KEY n’est pas configuré." }, 503);

    const stripe = new Stripe(secret);
    const body = await readJson(req);
    const priced = validateAndPriceCart(body.cart);
    const customer = normalizeCustomer(body.customer);

    const minOrderCents = Number(process.env.MIN_ORDER_CENTS || 0);
    if (priced.subtotalCents < minOrderCents) {
      return json({ error: `Commande minimum : ${(minOrderCents / 100).toFixed(2)} €.` }, 400);
    }

    const deliveryFeeCents =
      customer.mode === "Livraison" ? Number(process.env.DELIVERY_FEE_CENTS || 0) : 0;
    const totalCents = priced.subtotalCents + deliveryFeeCents;
    const pendingId = crypto.randomUUID();

    const siteUrl = String(
      process.env.SITE_URL ||
      process.env.URL ||
      new URL(req.url).origin
    ).replace(/\/$/, "");

    const pending = {
      id: pendingId,
      createdAt: new Date().toISOString(),
      customer,
      items: priced.items,
      subtotalCents: priced.subtotalCents,
      deliveryFeeCents,
      totalCents,
      status: "awaiting_payment"
    };
    await savePending(pending);

    const lineItems = priced.items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "eur",
        unit_amount: item.unitCents,
        product_data: {
          name: item.name,
          description: item.description || undefined
        }
      }
    }));

    if (deliveryFeeCents > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: deliveryFeeCents,
          product_data: { name: "Frais de livraison" }
        }
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      payment_method_types: ["card"],
      customer_email: customer.email,
      line_items: lineItems,
      success_url: `${siteUrl}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cancel.html`,
      client_reference_id: pendingId,
      metadata: { pending_id: pendingId },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60
    });

    return json({ url: session.url });
  } catch (error) {
    console.error("create-checkout-session", error);
    return json({ error: error.message || "Erreur de paiement." }, 400);
  }
};

function normalizeCustomer(value) {
  const customer = value && typeof value === "object" ? value : {};
  const mode = cleanText(customer.mode, 30);
  const normalized = {
    name: cleanText(customer.name, 100),
    phone: cleanText(customer.phone, 30),
    email: cleanText(customer.email, 180).toLowerCase(),
    mode: mode === "Livraison" ? "Livraison" : "À emporter",
    address: cleanText(customer.address, 250),
    requestedTime: cleanText(customer.requestedTime, 80),
    promoCode: cleanText(customer.promoCode, 50),
    note: cleanText(customer.note, 600)
  };

  if (!normalized.name || !normalized.phone || !normalized.email.includes("@")) {
    throw new Error("Coordonnées client incomplètes.");
  }
  if (normalized.mode === "Livraison" && !normalized.address) {
    throw new Error("Adresse de livraison manquante.");
  }
  return normalized;
}

export const config = { path: "/api/create-checkout-session" };
