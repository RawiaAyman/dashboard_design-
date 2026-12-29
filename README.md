# Reliance Hub

Internal dashboards for **Spare Parts procurement** and **Quality Control**, built with React, TypeScript, Vite and Material UI.

> All data in this repository is **synthetic**. Never commit real exports, records or vendor information.

## Getting started

Requires Node.js 22.22 or newer.

```bash
npm ci
npm run dev        # http://localhost:5173
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type-check and production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Calculation and data-contract tests |
| `npm run mock:generate` | Regenerate the synthetic data |

## Pages

| Route | Page |
| --- | --- |
| `/procurement/overview` | Spare Parts overview |
| `/procurement/details` | PR status cards and table |
| `/procurement/vendor-material` | Vendor and material analytics (default) |
| `/quality-control/summary` | QC charts and plant summary |
| `/quality-control/production` | Production orders and raw materials |

## Project layout

```
src/
  components/  common, layout, charts, tables, filters, dialogs
  pages/       one component per route
  data/        config/ (static configuration), mock/ (synthetic JSON)
  services/    DataSource contract with mock and HTTP implementations
  hooks/       data queries and reusable view behaviour
  utils/       calculations and data processing (no React)
  types/       data interfaces
  theme/       design tokens and MUI theme
  styles/      stylesheets
```

Data flows one way: `services` → `hooks/queries.ts` (TanStack Query) → pages → components. Components never import data files.

## Company logo

Replace `public/brand/logo.svg`, or point `LOGO_SRC` in `src/data/config/branding.ts` at another file. The image keeps its aspect ratio inside a slot 44 px high and up to 128 px wide (56 px on phones).

## Connecting a backend

Set these in `.env.local` (see `.env.example`):

```bash
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=/api
API_PROXY_TARGET=http://localhost:8080   # development only
```

| Method and path | Response type (`src/types`) |
| --- | --- |
| `GET /me` | `CurrentUser` |
| `GET /procurement/pr-status` | `PrStatusDataset` |
| `GET /procurement/pr-kpis` | `PrKpiData` |
| `GET /procurement/vendor-material` | `VendorMaterialDataset` |
| `GET /quality-control/production` | `ProductionDataset` |
| `GET /quality-control/vendor-grades` | `VendorGradeData` |
| `PUT /quality-control/vendor-grades` | body `VendorGrades`, reply `204` |
| `GET /quality-control/admixture-totals` | `AdmixtureTotal[]` |

The files in `src/data/mock` are working examples of each shape.

Before using real data, the backend must:

- authenticate every request (the app sends cookies with `credentials: 'include'`) and authorise per department;
- protect `PUT` against cross-site request forgery;
- serve over HTTPS and keep database and SAP credentials server-side.

The app has no login screen or error-reporting of its own. Add authentication before exposing it outside a trusted network.

The production dataset is currently loaded in one request and filtered in the browser. For years of history, add month parameters to that endpoint.

## Deployment

The app uses browser-history routing, so the web server must return `index.html` for unknown paths. To host under a sub-path, build with `npx vite build --base=/your-path/`.

A build made with `VITE_DATA_SOURCE=api` still contains the (synthetic) mock files as unused chunks.

## Known limitations

Carried over from the original dashboard:

- The procurement **Date Filter** only shows a message; it does not filter.
- **Settings** and the Profitability, Warehouse and Operations departments have no screens.
- The PR KPI cards come from their own summary, so their counts need not match the table rows.
- Material price rows, buyer contributions and admixture totals are displayed as delivered, not recalculated.
- **Ice Cost/m³** stays blank until the production endpoint supplies `icePrice`. The source dashboard sets no price, and the mock data does not either.
- The ice cards label their figure "Ice kg/m³" but show the unit as `/kg`. This is carried over from the source dashboard unchanged.

Dependency note: `npm audit` reports `xlsx@0.18.5` (the last version on the npm registry). Both advisories concern **reading** untrusted spreadsheets; this app only writes them. Revisit this before adding any file import, using SheetJS's own distribution or another library.

## Before publishing

```bash
git init
git add -A
git status          # review every file before committing
```

`.gitignore` does not remove files Git already tracks. If real data was ever committed to a repository, `git rm --cached <file>` is not enough because it stays in history: start a new repository, or rewrite history (for example with `git filter-repo`) and rotate anything sensitive.
