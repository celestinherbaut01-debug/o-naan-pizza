# Configuration Stripe

## 1. Utiliser le compte du restaurateur

Le compte Stripe doit appartenir à l’entreprise qui encaisse. Le restaurateur renseigne son identité, son entreprise et son compte bancaire.

## 2. Mode test

Dans Stripe, utilise d’abord les données de test. Récupère la clé secrète `sk_test_...`, puis ajoute-la dans Netlify sous `STRIPE_SECRET_KEY`.

Ne copie jamais cette clé dans le HTML, GitHub, un message ou une capture.

## 3. Déployer une première fois

Dans Netlify :

1. Add new project / Import from Git.
2. Choisir le dépôt GitHub.
3. Netlify lit automatiquement `netlify.toml`.
4. Ajouter `SITE_URL` avec l’adresse réelle du site.
5. Redéployer.

## 4. Créer le webhook

Dans Stripe, ajoute un endpoint :

```text
https://VOTRE-DOMAINE/api/stripe-webhook
```

Événements :

```text
checkout.session.completed
checkout.session.async_payment_succeeded
```

Copie le secret `whsec_...` dans Netlify sous `STRIPE_WEBHOOK_SECRET`, puis redéploie.

## 5. Carte de test

```text
4242 4242 4242 4242
Expiration future, par exemple 12/34
CVC 123
```

## 6. Passage en production

- remplacer `sk_test_...` par `sk_live_...` ;
- créer un webhook dans l’environnement réel ;
- remplacer le secret `whsec_...` ;
- vérifier les informations bancaires du restaurateur ;
- redéployer ;
- faire une petite vraie commande.

## Pourquoi la commande n’est pas validée depuis le navigateur

Le navigateur peut être fermé ou modifié. La seule confirmation fiable vient du webhook signé par Stripe. Le code `stripe-webhook.mjs` vérifie la signature avant d’enregistrer et d’imprimer la commande.
