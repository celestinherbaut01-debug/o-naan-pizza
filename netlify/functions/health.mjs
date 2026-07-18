import { json } from "./_lib/http.mjs";

export default async () => json({
  ok: true,
  service: "O'Naan Pizza",
  stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
  webhookConfigured: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
  printNodeEnabled: process.env.PRINTNODE_ENABLED === "true",
  timestamp: new Date().toISOString()
});

export const config = { path: "/api/health" };
