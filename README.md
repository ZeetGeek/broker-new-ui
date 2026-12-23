# Ogently (frontend)

A real estate CRM for brokers, built for a global audience and for cheap
Android phones first. **Phase 1** ships a broker-only CRM; **Phase 2** connects
property owners to it.

- Product, phases, and rules: [`AGENTS.md`](AGENTS.md) — start here
- Phase detail and scope: [`docs/PHASES.md`](docs/PHASES.md)
- All docs: [`docs/README.md`](docs/README.md)

This repo is the frontend only (Next.js App Router, React, Tailwind v4,
shadcn/ui). The API is a separate repository (`broker-backend`).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Copy the environment variables your deployment needs into `.env` (never commit
it). `NEXT_PUBLIC_FEATURE_PLATFORM_OWNER` must stay unset or `false` for a
Phase 1 build — see `docs/BROKER_ONLY_DEPLOYMENT.md`.

## Checks

```bash
npm run check      # lint + format check + typecheck
npm run test       # unit tests in lib/
npm run build      # production build
```

## Adding shadcn components

`npx shadcn@latest add <name>` writes to `components/ui/`. Do not edit those
files; wrap them in `components/shared/`. If the generated code imports
`lucide-react`, switch it to `@/components/shared/icons` (Tabler).
