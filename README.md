# API Documentation Editor Platform (MVP)

Vue 3 web-app to browse a docs tree, edit Markdown with structured **Endpoint Blocks**, preview output, and manage **draft/published** versions — backed by a mock API (MSW).

This repo is also intentionally aligned with roles like **“documentation developer (Vue + MKDocs)”**: it contains a CMS-like fake API reference, RBAC notes, and export to `.md` so you can move content into MKDocs.

## Tech stack

- Vue 3 + TypeScript + Vite
- Pinia, Vue Router
- TailwindCSS
- HTTP: axios + interceptors
- Markdown editor: **@toast-ui/editor**
- Markdown preview: **markdown-it**
- Mock backend: **MSW (Mock Service Worker)**

## Requirements

- Node.js 18+ (recommended 20+)
- npm / pnpm / yarn

## Install

```bash
npm install
```

> `postinstall` runs `msw init public/ --save` to generate `public/mockServiceWorker.js`.

If you see any issues, run manually:

```bash
npm run msw:init
```

## Run (dev)

```bash
npm run dev
```

Open the URL printed by Vite (default: http://localhost:5173).

## Demo users

Password: any **non-empty** value

- `viewer@example.com` — **viewer** (read only)
- `editor@example.com` — **editor** (can edit + save drafts)
- `admin@example.com` — **admin** (can publish + create pages)

## Seeded fake documentation (CMS-style)

The mock DB contains a realistic CMS-like doc set:

- Introduction (base URL, conventions)
- Architecture (modules, draft→publish flow)
- Authentication (login/refresh/logout)
- Roles & Permissions (RBAC)
- API Reference:
  - Users (list/get/create/update/delete)
  - Content Pages (list/create/publish)
  - Media (upload/get)
  - Webhooks (list/create/delete)
- Errors (standard error envelope)
- Pagination & Filtering

## Features (MVP)

- Auth (token in `localStorage`), axios interceptor adds `Authorization: Bearer ...`
- Sidebar docs tree (built from `parentId`), active highlight
- Search in sidebar with 300ms debounce
- Docs workspace tabs:
  - **Edit**: page title + Toast UI markdown editor
  - **API Blocks**: create/edit endpoint blocks (modal) + optional OpenAPI JSON import
  - **Preview**: rendered markdown + endpoint blocks as cards
- Draft / Publish:
  - **Save draft** (editor/admin)
  - **Publish** (admin) increments version and sets status `published`
- Unsaved changes indicator
- Export current page to `.md` (markdown + endpoint blocks appended as markdown sections)
- Screenshot mode: toggles a clean centered layout for taking nice screenshots
- Mock DB persistence: MSW database is stored in `localStorage` (refresh-safe)

## MKDocs workflow (how to use export)

If you maintain docs in MKDocs:

1. Open a page in the app
2. Click **Export .md**
3. Put the file into your MKDocs repo `docs/` folder
4. Add it to `mkdocs.yml` navigation

> This MVP focuses on editing and preview. MKDocs build pipeline is intentionally not bundled here.

## Project structure

```
src/
  api/                 axios instance + API clients
  components/
    layout/            AppShell + Sidebar
    docs/              editor/preview/blocks components
    ui/                small UI primitives
  pages/               route pages (Login, Docs, 404)
  router/              Vue Router + auth guard
  stores/              Pinia stores (auth, docs)
  types/               DTO types
  mocks/               MSW handlers + in-memory seed DB
  utils/               helpers (tree, debounce, export, openapi, download)
  styles/              tailwind entry
```

## Notes / extending

- Persistence: MSW mock DB is persisted in `localStorage` (refresh-safe). Replace `src/mocks/*` with a real backend when ready.
- RBAC: enforced in UI and mock endpoints (viewer can't save, admin-only publish/create).
- OpenAPI import is intentionally minimal: upload JSON → pick operation → create EndpointBlock.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run typecheck
npm run lint
npm run format
```
