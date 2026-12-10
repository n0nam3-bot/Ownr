# Ownr

Ownr is a free public housing-history research tool for renters in New York City, Yonkers, and New Jersey. Its primary purpose is to show building-level housing complaints and violations before a visitor decides whether to rent.

**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git

## Current stage

The current code includes a live, read-only NYC HPD renter search. It begins with HPD's Buildings Subject to HPD Jurisdiction index and joins housing-code violations and complaint problems by building ID. If the monthly building index misses an address or is unavailable, it also queries the daily condition datasets directly by address. The visitor experience leads with open violations, Class B/C hazard counts, HPD rent-impairing flags, distinct complaint IDs, problem records, dates, source links, and explicit unavailable/cap warnings. Registration contacts, ownership, and LLC research are deferred. Core search is free, with no visitor account, subscription, paid report, or paywall. The connector remains pending deployed verification and does not persist records into Neon. Yonkers and New Jersey live search remain future phases. No sample property data is shown.

## Stack

- Next.js App Router and TypeScript
- React and Tailwind CSS
- Neon PostgreSQL (planned for later durable ingestion; not required for current read-only search)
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

## Free-access policy

- Core visitor searches and public-record results are free. No login, paid report, subscription, or paywall is required.
- Phase 1 uses official public datasets; the NYC Open Data app token is optional and is not required for basic lookup.
- Do not add paid data providers, visitor billing, or gated public results without an explicit owner decision. Hosting and source rate limits are operational constraints and must be documented honestly.

## Data integrity

- Keep recorded deed parties, assessed owners, HPD registration contacts, managing agents, and beneficial owners separate.
- Never infer common ownership from a shared address, agent, or contact alone.
- Treat a complaint as a report, not a verified violation.
- Preserve dates, original source statuses, source URLs, and data limitations.
- Respect Daniel's Law redactions and source-specific access restrictions.

## ZIP workflow

The GitHub Actions ZIP importer is installed at `.github/workflows/import-zip.yml`. The first bootstrap ZIP was successfully imported. Future update ZIPs go into `uploads/`; ordinary update ZIPs must be delta-only and must not include workflow files.

See `HANDOFF.md` for the verified project state and next development priority.
