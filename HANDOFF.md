# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Branch:** `main`
**Current release:** `0.5.1-typescript-search-fix`
**Product rule:** Free, public renter research. Complaints and violations are the primary feature; ownership research follows later.

## Current product state

Ownr is being built to help renters review a building's public housing-condition history before deciding whether to move in. Basic visitor searches and public-record results must remain free, with no visitor account, subscription, paid report, or paywall. Do not introduce paid data providers or visitor billing without explicit approval.

The current source code implements read-only NYC HPD and supplemental Department of Buildings (DOB) address lookups. It is not yet verified as a deployed production service. Yonkers and New Jersey live search are not implemented. Ownership, registration contacts, LLC/entity networks, ACRIS/deed research, portfolio maps, and monitoring are deferred.

## Repository continuity and base

- The owner confirmed the corrected bootstrap `r1` ZIP was the only successful bootstrap import. The original failed ZIP was deleted and was not imported.
- The prior renter-first `0.4.1` ZIP was not visible in the publicly retrievable `main` files when this session was checked. The current public raw `main` still showed package version `0.2.0`, `propertySearch: "not_connected"`, and the older registration/owner-focused search page. To avoid depending on uncertain upload state, this delivery includes the full renter-first HPD update plus the DOB expansion as a fresh combined overlay.
- The exact current full `main` SHA could not be independently resolved from the available GitHub view. The base SHA is therefore `null` in the delivery manifest. This is traceability only and never an update gate.
- Work proceeded from the best verifiable repository snapshot and the owner-confirmed bootstrap state. No local Git clone or push was performed.
- Preserve `.github/workflows/import-zip.yml`. It is installed and must not be included in ordinary update ZIPs. It validates, extracts, and commits files; it does not deploy the website.

## Active NYC renter-search sources

### HPD

- Buildings Subject to HPD Jurisdiction: `kj4p-ruqc` (monthly). This is broader than the registration dataset but is not a directory of every NYC building.
- Housing Maintenance Code Violations: `wvxf-dwi5` (daily).
- Housing Maintenance Code Complaints and Problems: `ygpa-z7cr` (daily).
- Search begins with the HPD jurisdiction building index, joins condition rows by HPD Building ID, and falls back to direct address matching against the daily complaints and violations datasets if the monthly index misses an address or is unavailable.
- The renter-search route does not query registration or contact datasets.
- HPD complaint problems are row-based; one complaint can include multiple problem rows. Show distinct complaint IDs separately from problem-row counts.
- Preserve HPD Class A/B/C/I, open/closed status, dates, descriptions, and `RentImpairing` source flags. An open source status does not prove the physical condition remains today.
- Up to 5,000 condition rows per HPD dataset/query are returned; reaching the cap is disclosed and may mean additional records exist.

### Department of Buildings

- DOB Complaints Received: `eabe-havv` (daily).
- Older DOB BIS civil penalties: `3h2n-5cm9` (weekdays).
- DOB NOW Safety Violations: `855j-jady` (daily).
- DOB ECB/OATH summonses: `6bgk-3dad` (weekdays).
- DOB complaints are reports received by the agency, including reports originating from 311 or entered by staff; they are not proof that a condition was substantiated.
- Older BIS penalties, DOB NOW safety violations, and OATH/ECB summonses are separate record families with different status meanings. Some civil penalties may overlap between the older and newer datasets; do not sum raw rows as unique violations.
- Complaint, older violation, and safety-violation datasets may be queried by normalized address where their schema contains the subject building address. HPD-linked BINs are also used where available.
- ECB summonses are matched only by an HPD-linked subject-building BIN. Respondent address fields identify a cited party and are not treated as the building's address. When no HPD BIN is available, the ECB source is explicitly `not_searched`.
- Each DOB dataset is capped at 750 records per address search. A reached cap is disclosed.

## Technical and data limitations

- HPD and DOB results are live read-only Socrata queries, not bulk ingestion. No raw source rows are persisted in Neon.
- Requests are cached for ten minutes. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only; it is not required for a basic visitor lookup.
- A missing row or unavailable source is not evidence of zero history or a safe building.
- Address-range buildings, spelling variations, records without stable building IDs/BINs, and agency datasets outside the active connectors may be missed.
- Source-specific API calls have not yet been validated from a production Vercel deployment. Mocked tests do not count as live integration verification.
- No property safety score or pass/fail judgment is permitted.

## Hosting decision

Host the full-stack Next.js application on **Vercel**, not GitHub Pages. GitHub Actions `import-zip.yml` only validates, extracts, and commits uploaded source files to `main`; it does not host or deploy Ownr. After the owner connects `n0nam3-bot/Ownr` to a Vercel project and selects `main` as the production branch, Vercel Git integration should deploy each successful import commit. The project connection and production deployment have not yet been verified. No `pages.yml` is required.

## Latest Vercel build failure and correction (0.5.1)

- Vercel's production build for commit prefix `21558c3` compiled the Next.js bundle successfully, then failed during TypeScript checking. It reported two strict typing errors in `src/app/search/page.tsx`: the selected region was inferred as `string` rather than `SearchRegion`, and the Yonkers/New Jersey `sourceLinks` conditional inferred optional `undefined` keys instead of `Record<string, string>`.
- Corrected the search page by importing `SearchRegion`, typing `regionLabels` as `Record<SearchRegion, string>`, and declaring the parsed route region as `SearchRegion`. Corrected the search service by explicitly typing the selected jurisdiction's source-link map as `Record<string, string>` before returning it. No type suppression or compiler relaxation was added.
- Incremented the application/package release to `0.5.1-typescript-search-fix`. The Vercel log proves commit `21558c3` was the build input; the full base SHA was not resolved in this sandbox and is not an update gate.
- The exact code fix is expected to remove the two reported compiler errors. A full `npm run typecheck` and `npm run build` still must pass in Vercel after this ZIP is imported; those results are not claimed in advance.

## Verification baseline for release 0.5.0

See `docs/operations/LAST_DELIVERY.json` for the exact archive manifest and checks. This code snapshot has passing Node connector/source tests and ZIP-importer tests, plus TypeScript/TSX syntax validation. Full TypeScript typecheck and Next.js production build are not verified because project dependencies are unavailable in the sandbox. Real Socrata responses, production Vercel deployment, visitor searches, and Neon migration are not verified.

## Next engineering priorities

1. Import the combined delta ZIP, verify the GitHub Actions commit, then connect the repository to Vercel and confirm the production build and `/api/health` endpoint.
2. Test representative NYC addresses in all five boroughs against the live HPD and DOB APIs. Verify address matching, returned field names, BIN joins, source statuses, freshness, cache behavior, and source caps.
3. Improve address-range matching, pagination/continuation, record deduplication and completeness indicators before describing NYC coverage as comprehensive.
4. Audit and implement NYC DOB permits/inspections and other useful renter-condition records where official access and semantics are clear.
5. Build Yonkers, then New Jersey renter-history connectors, with municipality/source-specific coverage disclosures.
6. Defer ownership/LLC/deed/portfolio research until renter-focused history is dependable.

## Delivery workflow rules

- Every update is a fresh delta against the latest available `main`. A SHA is historical metadata only; a mismatch or unavailable SHA must never block an update, trigger rollback, or require reuse of an older ZIP.
- Do not ask the owner for a repository ZIP or previous delivery ZIP.
- Ordinary ZIPs contain complete changed/new files at exact repository-relative paths and are uploaded to `uploads/`.
- Always update `HANDOFF.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json`, plus affected documentation. Update `PROJECT_MAP.md` and source inventory when structure/integrations change.
- Update `src/lib/release.ts` whenever application behavior changes.
- Preserve `uploads/.gitkeep` and the installed import workflow. Never include `.github/workflows/` in an ordinary update ZIP.
- Owner works through GitHub's phone/web interface. Provide concise steps only when the owner needs to act.
