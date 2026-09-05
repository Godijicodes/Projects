# National Land Acquisition & Management System — GodijiCodes

A real-time GIS control tower for national land acquisition: cadastral parcel mapping,
Indic document (deed) AI extraction, a 12-stage statutory workflow, a 7-factor risk
engine, compensation/DBT tracking, statutory hearings, and satellite/field audit.

**Live demo:** https://godijicodes-nlams.netlify.app

## Tech stack
- Vite + React 19 + TypeScript
- Tailwind CSS v4
- Recharts (charts), lucide-react (icons), React Router
- Custom SVG cadastral map renderer (no external map keys needed)

## Run it locally
Requires Node.js 20+.

```bash
npm install
npm run dev
```
Then open the URL it prints (e.g. http://localhost:5173).

## Build for production
```bash
npm run build     # outputs to dist/
npm run preview   # serve the production build locally
```

## Notes
- **No API keys required.** All data is rich in-memory seed data (`src/lib/seed.ts`)
  — ~42 cadastral parcels around Sonipat, Haryana, with deeds, stages, risk,
  compensation, hearings and audits. Swap the seed layer for a real backend later.
- Deploys to Netlify as a static SPA (`netlify.toml` handles the client-side routing fallback).

## Structure
```
src/
├── pages/        Landing, Dashboard, Parcels, Documents, Risk, Compensation, Hearings, Audit
├── components/   ui.tsx (primitives), widgets.tsx, layout/AppShell, map/ParcelMap
└── lib/          types, seed data, stages, risk model, formatters
```

Team GodijiCodes — Mayank Joshi · Aditya Kumar · Aditya Kumar Singh · Tanmay Prakash
