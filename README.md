# Ownr

Ownr is a free public housing-history research tool for renters in New York City, Yonkers, and New Jersey. Its primary purpose is to show building-level housing complaints and violations before a visitor decides whether to rent.

**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git

## Current stage

The current code includes live, read-only NYC HPD and supplemental Department of Buildings (DOB) renter searches. The visitor interface follows the Ownr municipal record-desk design system documented in `DESIGN.md`; the homepage and search form are NYC-first, and the results page retains editable address search. HPD search begins with Buildings Subject to HPD Jurisdiction and joins housing-code violations and complaint problems by building ID. If the monthly building index misses an address or is unavailable, it also queries the daily condition datasets directly by address. DOB adds separate datasets for complaints received, older BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses. Address matching is used only where a dataset contains the subject building address; ECB summonses are associated with a building only through an HPD-linked BIN, never by respondent address. The visitor experience leads with open violations, Class B/C hazard counts, HPD rent-impairing flags, distinct complaint IDs, problem records, dates, source links, and explicit unavailable/cap warnings. Registration contacts, ownership, and LLC research are deferred. DOB complaint, BIS civil penalty, DOB NOW safety, and OATH/ECB records are shown as distinct source families and may overlap. Core search is free, with no visitor account, subscription, paid report, or paywall. Both agency connectors remain pending deployed verification and do not persist records into Neon. ECB summonses are matched only with an HPD-linked subject-building BIN; respondent addresses are not treated as building addresses. Yonkers and New Jersey live search remain future phases. No sample property data is shown.

## Stack

- Next.js App Router and TypeScript
- React and Tailwind CSS
- Neon PostgreSQL (planned for later durable ingestion; not required for current read-only search)
- MapLibre (planned after verified geographic data is available)
- Vercel (recommended application hosting; connect the GitHub repository for automatic `main` deployments)

## Hosting

Ownr is a full-stack Next.js application. Host the application on Vercel, not GitHub Pages. The installed GitHub Actions ZIP importer only validates, extracts, and commits uploaded source files; it does not publish the website. After connecting `n0nam3-bot/Ownr` to a Vercel project and selecting `main` as the production branch, each successful ZIP-import commit to `main` can trigger a Vercel production deployment automatically. See `docs/operations/HOSTING.md`.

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

See `HANDOFF.md` for the verified project state and next development priority. Read `DESIGN.md` before making visual changes.
