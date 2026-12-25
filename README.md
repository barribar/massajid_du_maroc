# Massajid du Maroc — مساجد المغرب

Application web dynamique bilingue (**Français / Arabe** avec bascule **LTR / RTL**) construite avec **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** et **SQLite (`better-sqlite3`)**, à partir de la base `massajid.db`.

## Fonctionnalités

- **Navigation hiérarchique publique (lecture seule)** :
  `Accueil (Régions)` → `Région (Provinces + badge jihat)` → `Province (Préfectures)` → `Préfecture (Massjids)` → `Fiche détaillée du Massjid` avec fil d'Ariane dynamique.
- **Recherche en direct** sur les noms FR/AR, quartiers et adresses.
- **Résolution stricte des images GitHub** (`src/lib/images.ts`) avec fallback SVG marocain-andalou en cas de 404.
- **Cartographie interactive Leaflet** (`src/lib/geo.ts`) extrayant automatiquement `lat`/`lng` depuis l'`iframe` (`!2d<lng>`, `!3d<lat>`) avec bouton « Ouvrir dans Google Maps » et fallback iframe sécurisé.
- **Galerie & Lightbox** : miniatures (`01.jpg` + `massajid_app_images`) et modale Lightbox centrée avec navigation `Précédent` / `Suivant` / `Fermer` et clavier (`←`, `→`, `Échap`), plus modale globale `Images` depuis le menu.
- **Espace Admin (`/admin`)** protégé par cookie signé (`HttpOnly`, `SameSite=Lax`) :
  - CRUD complet avec validation Zod et requêtes préparées pour Régions, Provinces, Préfectures, Massjids (sélection en cascade) et Images (`njpg`).
  - Aperçu en direct des images GitHub et des coordonnées extraites.
  - Confirmation explicite avant suppression avec détection des enregistrements enfants.
  - Déploiement de `massajid.db` vers GitHub via l'API REST GitHub côté serveur (`/api/admin/deploy`).

## Installation en local

1. **Installer les dépendances** :
   ```bash
   npm install
   ```

2. **Configurer l'environnement** :
   Copier `.env.example` vers `.env.local` (ou `.env`) et renseigner vos variables :
   ```bash
   cp .env.example .env.local
   ```
   Vérifier notamment :
   - `DATABASE_PATH=./data/massajid.db` (le fichier `massajid.db` doit être présent dans `./data/massajid.db`).
   - `ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET` (clé aléatoire d'au moins 32 caractères).

3. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```
   Le site est accessible sur [http://localhost:3000](http://localhost:3000) et l'espace admin sur [http://localhost:3000/admin](http://localhost:3000/admin).

4. **Build de production** :
   ```bash
   npm run typecheck
   npm run build
   npm run start
   ```

## Configuration du déploiement GitHub (`massajid.db`)

Dans `.env.local`, configurez :
- `GITHUB_TOKEN` : Personal Access Token GitHub (Fine-grained ou classic avec permission `Contents: Read and write` sur le dépôt cible).
- `GITHUB_REPO` : dépôt cible au format `owner/repo` (ex: `barribar/massajid`).
- `GITHUB_BRANCH` : branche cible (ex: `main`).
- `GITHUB_DB_PATH` : chemin du fichier dans le dépôt (ex: `data/massajid.db`).

Le bouton **« Déployer la base sur GitHub »** dans `/admin` exécute un `WAL checkpoint` SQLite puis pousse la base encodée en base64 via l'API GitHub côté serveur sans jamais exposer `GITHUB_TOKEN` au navigateur.
