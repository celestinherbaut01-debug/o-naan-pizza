# Impression automatique avec PrintNode

## Principe

```text
Webhook Stripe confirmé
→ création de la commande
→ génération d’un ticket PDF 80 mm
→ API PrintNode
→ logiciel PrintNode du restaurant
→ imprimante thermique
```

## Installation sur l’ordinateur

1. Brancher l’imprimante.
2. Installer son pilote.
3. Vérifier une impression normale.
4. Installer le client PrintNode.
5. Se connecter au compte PrintNode.
6. Vérifier que l’imprimante est détectée.
7. Récupérer la clé API PrintNode.
8. Récupérer le `printerId`.

## Variables Netlify

```text
PRINTNODE_ENABLED=true
PRINTNODE_API_KEY=...
PRINTNODE_PRINTER_ID=...
PRINTNODE_PAPER_WIDTH_MM=80
```

Pour une imprimante 58 mm, remplacer `80` par `58`.

## Test

Ouvre `/admin/`, entre `ADMIN_TOKEN`, puis clique sur « Ticket test ».

## Sécurité et fiabilité

- la clé PrintNode reste côté serveur ;
- le webhook continue d’enregistrer la commande même si l’impression échoue ;
- une erreur d’impression est conservée dans la commande ;
- le tableau comprend un bouton « Réimprimer » ;
- laisser l’ordinateur, Internet, PrintNode et l’imprimante allumés.
