# Ownr

Ownr is an evidence-led public property ownership and building research platform for New York City, Yonkers, and New Jersey.

**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git

## Current stage

The Ownr application foundation and source catalog are established. The current code includes a live, read-only NYC HPD address lookup for building registrations, registration contacts, violations, and complaint problems. The connector is still in preview pending deployed Vercel verification; it does not persist records into Neon. Owner-name/LLC/parcel search, bulk ingestion, and live Yonkers/New Jersey search are not connected. No sample property data is shown.

## Stack

- Next.js App Router and TypeScript
- React and Tailwind CSS
- Neon PostgreSQL (planned; requires `DATABASE_URL`)
- MapLibre (planned after verified geographic data is available)
- Vercel (planned hosting)

## Local development

Requirements: Node.js 22.14+ or 24+, npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Database

Review and apply `database/migrations/0001_initial_schema.sql`, then run `database/seeds/001_source_catalog.sql` to populate the documented source register. Set `DATABASE_URL` as a server-only environment variable. Never expose it through a `NEXT_PUBLIC_` variable.

## Source catalog

`data/sources/catalog.json` identifies official sources, integration progress, and limitations. A live read-only lookup can be available while bulk ingestion and persistence remain incomplete. Read `docs/architecture/SOURCE_INVENTORY.md` and the applicable jurisdiction README before changing a connector.

## Data integrity

- Keep recorded deed parties, assessed owners, HPD registration contacts, managing agents, and beneficial owners separate.
- Never infer common ownership from a shared address, agent, or contact alone.
- Treat a complaint as a report, not a verified violation.
- Preserve dates, original source statuses, source URLs, and data limitations.
- Respect Daniel's Law redactions and source-specific access restrictions.

## ZIP workflow

The GitHub Actions ZIP importer is installed at `.github/workflows/import-zip.yml`. The first bootstrap ZIP was successfully imported. Future update ZIPs go into `uploads/`; ordinary update ZIPs must be delta-only and must not include workflow files.

See `HANDOFF.md` for the verified project state and next development priority.
