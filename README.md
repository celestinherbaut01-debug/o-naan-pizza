# O’Naan Pizza — projet complet

Ce dossier contient deux versions :

- `APERCU-LOCAL-DOUBLE-CLIC.html` : aperçu visuel autonome, sans vrai paiement.
- `public/` + `netlify/functions/` : version de production avec Stripe, stockage des commandes, tableau restaurant et impression PrintNode.

## Contenu principal

```text
public/
  index.html                 Site public et panier
  success.html               Retour après paiement Stripe
  cancel.html                Paiement annulé
  legal.html                 Informations légales
  admin/index.html           Tableau privé du restaurant
  assets/img/                Photos optimisées
  data/catalog.json          Catalogue lisible

netlify/functions/
  create-checkout-session.mjs  Création du paiement Stripe
  stripe-webhook.mjs           Confirmation officielle du paiement
  orders.mjs                   Liste des commandes
  order-status.mjs             Changement de statut
  reprint.mjs                  Réimpression
  print-test.mjs               Ticket de test
  session-status.mjs           État du retour Stripe
  health.mjs                   Diagnostic
  _lib/                        Catalogue, stockage, sécurité, impression
```

## Fonctionnement réel

```text
Panier client
→ fonction Netlify qui recalcule tous les prix
→ page officielle Stripe Checkout
→ paiement confirmé par le webhook
→ commande enregistrée dans Netlify Blobs
→ tableau restaurant actualisé
→ notification sonore
→ ticket envoyé à PrintNode
```

## Installation rapide

```bash
npm install
npm run check
npm run dev
```

Pour la mise en ligne, importe le dépôt GitHub dans Netlify. Le fichier `netlify.toml` contient déjà le dossier publié et le dossier des fonctions.

## Sécurité

- Aucune clé secrète n’est présente dans le projet.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `ADMIN_TOKEN` et `PRINTNODE_API_KEY` doivent rester dans les variables Netlify.
- Le montant est recalculé côté serveur à partir du catalogue.
- Une commande n’est créée qu’après un webhook Stripe signé.
- Le tableau restaurant exige `ADMIN_TOKEN`.

## À valider avant le lancement

- tarifs et carte définitifs ;
- zones/frais de livraison ;
- horaires ;
- médiateur de la consommation ;
- liste complète des allergènes ;
- modèle exact de l’imprimante ;
- tests Stripe puis vraie commande de contrôle.
