# Massajid du Maroc — Project Context

## Current project status

The project is a dynamic bilingual Next.js App Router web app for browsing and administering Moroccan mosques, using the actual SQLite database at `data/massajid.db`.

Implemented in the working tree:
- Next.js 15 + React 19 + TypeScript + Tailwind CSS 4 foundation, with `better-sqlite3`, Leaflet, Zod, and lucide-react.
- Dynamic, uncached public server-rendered pages: `/`, `/regions`, `/regions/[id]`, `/provinces`, `/provinces/[id]`, `/prefectures`, `/prefectures/[id]`, `/masjids`, `/masjids/[id]`.
- REST read APIs for regions, provinces, prefectures, masjids, images, and live search. All data is queried from SQLite; no mock data.
- Public hierarchy cards, breadcrumbs, bilingual FR/AR selector with RTL/LTR, search, image gallery modal, mosque details, Leaflet with iframe fallback, and keyboard-operable lightbox.
- Admin `/admin` with signed HttpOnly/SameSite=Lax cookie login, Zod-validated prepared SQL CRUD for regions, provinces, prefectures, masjids and gallery image records, parent-child-aware delete confirmation, previews, and server-side GitHub database deploy endpoint.
- Database singleton `src/lib/db.ts`; write functions set `PRAGMA foreign_keys = ON`. Public pages are `dynamic = 'force-dynamic'`, API reads are uncached, mutations trigger path revalidation.
- Image helper `src/lib/images.ts` uses the configured raw GitHub base, normalizes Windows `image_dir`, resolves entity images / `01.jpg` / gallery images, and uses an elegant SVG fallback. `njpg` text records are excluded from gallery rendering.
- `src/lib/geo.ts` extracts all real DB `!2d<lng>!3d<lat>` coordinate patterns. A check against the actual database found 295/295 masjids had extractable coordinates and 295/295 had `position` links.
- `.env.example`, README, TypeScript and Next configuration, and root `.gitignore` are present.
- Real database copied to `data/massajid.db`. The root `massajid.db` remains too. Database has 12 regions, 75 provinces, 70 prefectures, 295 masjids, 2576 image rows. The unused `massajid_app_villes` exists and must remain ignored. Do not use broken `All_Images` or `All_Img_From_Directory_Plus_Count` views. `schema.sql` is the schema reference.

## Verification already performed

- `npm run typecheck` passed.
- `npm run build` passed. Build initially failed when fetching a Google font, then succeeded after removing the unavailable Cormorant Garamond import (display class now uses the loaded Plus Jakarta Sans face). The current layout imports Plus Jakarta Sans, Amiri and Cairo from `next/font/google`.
- Production server was started on port 3100 with `npm run start -- -p 3100`; it may still be running. Only stop it if its process is positively identified as one started by this session.
- `GET /api/regions` returned 12 real rows; `GET /api/masjids?limit=2` returned 295 total; `GET /api/masjids/32` returned Badr and six gallery rows with coordinates 33.596948841635445, -7.5340652648238535; search for Casablanca returned 3; `/regions/6` and `/masjids/32` each returned HTTP 200.
- GitHub deploy was not tested; `.env.local` has a blank `GITHUB_TOKEN` and placeholder admin credentials. Replace all local credentials/secrets before exposing or deploying. Never expose `GITHUB_TOKEN` to client code.

## Important safety and implementation notes

- Public interface remains read-only; all mutations exclusively use authenticated `/api/admin/*` endpoints.
- Validate and sanitize iframe `src` to trusted HTTPS Google Maps origins before rendering as iframe. Do not render raw iframe HTML.
- Ensure login/session behavior and secrets are production-safe; replace fallback `SESSION_SECRET` and default credential fallbacks in `src/lib/auth.ts` with strict configuration checks before production use. Consider rate limiting login and a CSRF/origin strategy for cookie-authenticated mutations.
- GitHub repository configuration should be corrected by the project owner; deploy only after explicitly configuring a token and target repository.
- Existing data includes 41 provinces without prefectures and 7 prefectures without masjids; do not fabricate entries. It also includes one `njpg` ending in `.txt`, which is filtered from gallery rendering.
- The current UI includes a global gallery modal opened from navbar. The app is dynamic; changes made in admin should show through fresh SSR/API reads.

## How to continue

1. Run a focused `npm run typecheck` / `npm run build` after any changes.
2. Continue runtime smoke testing on localhost:3100 if the existing server is alive, otherwise start it and test routes/API reads.
3. Review security hardening and production setup, especially iframe URL validation, environment-secret strictness, admin login abuse controls, CSRF protections, and deployment token configuration.
4. Improve any issues found while testing, and update this file with verified status.

## User’s explicit requirements

- The user reminded: “n'oublie pas backend et frontend” and “n'oublie pas que c'est un siteweb dynamique.” Ensure any future work covers both the frontend and backend, and retains dynamic data rendering.
- User asked to save this project context in `CLAUDE.md` and plans to continue later.
