# Ownr

Ownr is an evidence-led public property ownership and building research platform for New York City, Yonkers, and New Jersey.

**Repository:** https://github.com/n0nam3-bot/Ownr  
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git

## Current stage

This is the initial application foundation. The responsive Ownr site, region coverage overview, source catalog, data-integrity rules, and initial database schema are established. Property search is intentionally not connected yet; no sample property data is shown.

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

`data/sources/catalog.json` identifies official sources and their limitations. `catalogued` means Ownr has documented a source; it does not mean records are imported or searchable. Read `docs/architecture/SOURCE_INVENTORY.md` before implementing a connector.

## Data integrity

- Keep recorded deed parties, assessed owners, HPD registration contacts, managing agents, and beneficial owners separate.
- Never infer common ownership from a shared address, agent, or contact alone.
- Treat a complaint as a report, not a verified violation.
- Preserve dates, original source statuses, source URLs, and data limitations.
- Respect Daniel's Law redactions and source-specific access restrictions.

## ZIP workflow

The GitHub Actions importer is supplied separately as `.github/workflows/import-zip.yml`. Install it through the GitHub web interface before uploading the bootstrap ZIP to the repository root. Future update ZIPs go into `uploads/`. Future ordinary updates use delta-only ZIPs and must not include workflow files.

See `HANDOFF.md` for the verified project state and next development priority.
