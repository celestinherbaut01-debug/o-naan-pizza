import fs from "node:fs";
import path from "node:path";

const required = [
  "public/index.html",
  "public/admin/index.html",
  "public/success.html",
  "public/cancel.html",
  "public/legal.html",
  "netlify/functions/create-checkout-session.mjs",
  "netlify/functions/stripe-webhook.mjs",
  "netlify/functions/orders.mjs",
  "netlify/functions/_lib/catalog.mjs",
  "netlify.toml",
  ".env.example"
];

let failed = false;
for (const file of required) {
  if (!fs.existsSync(path.resolve(file))) {
    console.error("MANQUANT:", file);
    failed = true;
  } else {
    console.log("OK:", file);
  }
}
if (failed) process.exit(1);
console.log("Projet complet.");
