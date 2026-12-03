# gestion-stock-api

API de gestion de stock — NestJS + TypeORM + MySQL.

## Démarrage

1. Créer une base vide dans MySQL :
   ```sql
   CREATE DATABASE gestion_stock CHARACTER SET utf8mb4;
   ```
2. Copier `.env.example` en `.env` puis adapter (mot de passe MySQL, `JWT_SECRET`…).
3. Renseigner un `JWT_SECRET` unique et aléatoire, ainsi que des mots de passe uniques pour les trois comptes initiaux. L'application refuse de démarrer sans `JWT_SECRET` et refuse de créer un compte initial dont le mot de passe n'est pas configuré.
4. Installer et lancer :
   ```bash
   npm ci
   npm run start:dev
   ```
5. Au premier démarrage, les tables sont créées (`DB_SYNC=true`, **dev uniquement**) et les comptes initiaux sont créés avec les valeurs de `.env`.
6. Tester avec `requests.http` (extension REST Client de VS Code), après avoir remplacé ses valeurs `A_REMPLACER` par celles de `.env`.

## Tests

```bash
npm test
npm run test:e2e
```

Les tests e2e nécessitent une base MySQL configurée et accessible.

## Droits par rôle

| Route | Admin | Gérant | Propriétaire |
|---|:-:|:-:|:-:|
| `POST /auth/login`, `GET /auth/profile` | ✔ | ✔ | ✔ |
| `/users` (GET, POST, PATCH) | ✔ | | |
| `/categories`, `/products` (CRUD) | | ✔ | ✔ |
| `POST /stock/mouvements` | | ✔ | ✔ |
| `GET /stock/mouvements` (historique) | | | ✔ |
| `GET /stock/alertes` | | | ✔ |
| `GET /reports/stock`, `/reports/mouvements` | | | ✔ |
| `GET /logs` (journal de la plateforme) | | | ✔ |

Le Propriétaire hérite de tous les droits du Gérant.
Toutes les routes (sauf login) demandent `Authorization: Bearer <token>`.

## Règles métier appliquées

- RG3 référence produit unique · RG4 catégorie non vide non supprimable
- RG5 quantité > 0 · RG6 stock jamais négatif (transaction + verrou)
- RG7 mouvements non modifiables · RG8/RG9 alertes ouvertes/clôturées automatiquement
- RG2 compte désactivé : accès refusé immédiatement
- Journal : écrit automatiquement, aucune route de modification/suppression

## Remarques

- TypeScript est fixé en `^6` (la v7 est incompatible avec Nest CLI).
- `docs/schema.sql` = MLDr en SQL, **pour documentation** : ne pas l'exécuter avec `DB_SYNC=true`.
- En production : `DB_SYNC=false`, `JWT_SECRET` long et secret.
- Front React : mettre l'URL du front dans `CORS_ORIGIN` (ex. `http://localhost:5173`).
- Ne jamais réutiliser les mots de passe de développement en production.
