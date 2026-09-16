# Mon gestionnaire de tâches

Application web simple pour suivre ses tâches quotidiennes : titre, priorité et statut.

## Lancer l'application

Aucune installation n'est nécessaire. Deux options :

1. **Ouvrir directement le fichier** : double-cliquez sur `index.html` (ou ouvrez-le depuis votre navigateur).
2. **Servir le dossier** (recommandé pour éviter certaines restrictions de navigateur) :
   ```bash
   npx serve .
   # ou
   python3 -m http.server 8000
   ```
   Puis ouvrez `http://localhost:8000` (ou l'URL affichée).

## Fonctionnalités (v1)

- Ajouter une tâche avec un titre et une priorité (basse, moyenne, haute).
- Afficher la liste des tâches.
- Modifier le statut d'une tâche (à faire, en cours, terminé).
- Supprimer une tâche.
- Message affiché quand aucune tâche n'existe.

## Stockage des données

Les tâches sont sauvegardées dans le `localStorage` du navigateur : elles persistent entre les visites, mais restent locales à ce navigateur (pas de synchronisation entre appareils).

## Structure du projet

```
scrumapp/
├── index.html      # Structure de la page (formulaire + liste)
├── css/style.css   # Styles
├── js/app.js       # Logique applicative (ajout, statut, suppression, persistance)
└── README.md
```
