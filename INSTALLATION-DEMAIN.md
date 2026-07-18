# Installation demain chez le restaurateur

## À apporter

- ordinateur du restaurant ;
- accès au compte Stripe du restaurateur ;
- accès au compte Netlify ;
- accès au dépôt GitHub ;
- imprimante thermique et câble ;
- papier ;
- mot de passe Wi-Fi ;
- modèle exact de l’imprimante.

## Ordre conseillé

1. Brancher l’imprimante et imprimer une page depuis Windows ou macOS.
2. Installer le pilote constructeur si l’imprimante n’apparaît pas.
3. Installer PrintNode sur l’ordinateur.
4. Connecter PrintNode au compte choisi.
5. Vérifier que l’imprimante apparaît dans PrintNode.
6. Récupérer l’identifiant de l’imprimante.
7. Configurer Stripe en mode test.
8. Ajouter les variables dans Netlify.
9. Déployer le site.
10. Ajouter le webhook Stripe.
11. Tester une commande Stripe avec la carte de test.
12. Vérifier le tableau `/admin/`.
13. Envoyer un ticket avec le bouton « Ticket test ».
14. Tester l’impression automatique depuis une commande.
15. Passer ensuite aux clés Stripe réelles.
16. Faire une petite commande réelle et vérifier le virement dans Stripe.

## Variables Netlify

```text
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
SITE_URL
ADMIN_TOKEN
MIN_ORDER_CENTS
DELIVERY_FEE_CENTS
PRINTNODE_ENABLED
PRINTNODE_API_KEY
PRINTNODE_PRINTER_ID
PRINTNODE_PAPER_WIDTH_MM
```

## Test complet réussi lorsque

- le client paie ;
- Stripe affiche le paiement réussi ;
- `/success.html` retrouve la commande ;
- la commande apparaît dans `/admin/` ;
- une sonnerie retentit ;
- le ticket sort ;
- le restaurateur peut changer le statut et réimprimer.
