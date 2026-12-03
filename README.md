# Gestion de stock

Application de gestion de stock composée d'une API NestJS/MySQL et d'une interface React.

## Structure

- [`Backend/`](./Backend/README.md) : API REST NestJS, TypeORM et MySQL.
- [`Frontend/`](./Frontend/README.md) : interface React avec Vite.

## Prérequis

- Node.js et npm
- MySQL

## Installation locale

### 1. Base de données

Créer une base MySQL vide :

```sql
CREATE DATABASE gestion_stock CHARACTER SET utf8mb4;
```

### 2. API

Dans un terminal :

```bash
cd Backend
npm ci
cp .env.example .env
```

Configurer les paramètres MySQL et remplacer les valeurs vides de `ADMIN_PASSWORD`, `GERANT_PASSWORD` et `PROPRIETAIRE_PASSWORD` dans `Backend/.env`. Définir également un `JWT_SECRET` unique et aléatoire. Ces comptes initiaux sont créés au démarrage si leurs adresses ne sont pas déjà présentes.

Puis démarrer l'API :

```bash
npm run start:dev
```

L'API écoute par défaut sur `http://localhost:3000`.

### 3. Interface

Dans un autre terminal :

```bash
cd Frontend
npm ci
cp .env.example .env
npm run dev
```

L'interface Vite est disponible par défaut sur `http://localhost:5173`. Ajuster `VITE_API_URL` dans `Frontend/.env` si l'API écoute sur une autre adresse.

## Vérifications

```bash
# Backend
(cd Backend && npm run build && npm test)
# E2E backend : nécessite MySQL configuré
(cd Backend && npm run test:e2e)

# Frontend
(cd Frontend && npm run lint && npm run build)
```

Les tests e2e du Backend nécessitent une base MySQL configurée et accessible.

## Configuration et sécurité

- Ne jamais committer les fichiers `.env` ; seuls les fichiers `.env.example` sont destinés au dépôt.
- Utiliser des mots de passe uniques et un secret JWT aléatoire hors développement.
- `DB_SYNC=true` est réservé au développement ; désactiver la synchronisation TypeORM en production.
- Voir les README du [Backend](./Backend/README.md) et du [Frontend](./Frontend/README.md) pour les détails propres à chaque partie.
