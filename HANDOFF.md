# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Branch:** `main`
**Current release:** `0.7.2-cross-region-typeahead-polish`
**Product rule:** Public renter research, without account or paywall. Complaints and violations are the primary feature; ownership research follows later.


## Current implemented work — 0.7.2

- The owner confirmed the 0.6.0 redesign `r1` archive imported. This development update is a fresh delta from the complete local 0.6.0-r1 snapshot; the base SHA could not be independently resolved and is informational only.
- Added address autocomplete for NYC, Yonkers, and New Jersey using Photon/OpenStreetMap through `GET /api/address-suggestions`. Browser typeahead is debounced (420 ms), stale requests are aborted, the result list supports keyboard navigation, and manual address entry remains available. The route filters results to the target geography, requests building/house results, caches repeat queries, limits to eight suggestions, and reports provider errors without blocking manual entry.
- Added visible autocomplete loading feedback immediately during the debounce delay and during requests, submit spinner, disabled submit control, and a synchronous duplicate-submit lock. The area selector filters suggestions to the selected jurisdiction; automatic mode infers NYC, Yonkers, or New Jersey from a complete typed address where possible.
- Simplified the homepage and search form: one address-search task, compact sans-serif typography, one coverage distinction, no repeated free/account messaging, no redundant field instructions, and no unrelated marketing sections. The Data Sources page keeps only its title and source catalog.
- Address suggestions now cover NYC, Yonkers, and New Jersey. **Live building-condition records remain NYC HPD/DOB only.** Yonkers and New Jersey searches resolve/identify the address but return a clear not-connected state for condition history.
- Public Photon demo service is best-effort, intended for occasional queries and has no availability guarantee. Keep manual entry available and consider a dedicated/self-hosted service if traffic grows. OpenStreetMap attribution is shown by the search field.
- New test coverage: geocoder normalization, NYC/Yonkers/NJ region filtering, typed-address inference, loading/debounce, design, and coverage-contract checks. The external Hallmark browser linter, Avoid AI Design scanner, and production browser tests were not run in this sandbox.

## Current product state

Ownr is being built to help renters review a building's public housing-condition history before deciding whether to move in. Basic visitor searches and public-record results must remain free, with no visitor account, subscription, paid report, or paywall. Do not introduce paid data providers or visitor billing without explicit approval.

The owner reports that Ownr is live at https://own-r.vercel.app. The current code implements address autocomplete across NYC, Yonkers, and New Jersey, plus read-only NYC HPD and supplemental Department of Buildings (DOB) condition-record lookups. Yonkers and NJ condition records are not connected yet. This session did not independently verify a production browser search, live Photon response, or current deployment commit. Ownership, registration contacts, LLC/entity networks, ACRIS/deed research, portfolio maps, and monitoring are deferred.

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

Host the full-stack Next.js application on **Vercel**, not GitHub Pages. GitHub Actions `import-zip.yml` only validates, extracts, and commits uploaded source files to `main`; it does not host or deploy Ownr. After the owner connects `n0nam3-bot/Ownr` to a Vercel project and selects `main` as the production branch, Vercel Git integration should deploy each successful import commit. The owner reports the production site is live at `https://own-r.vercel.app`. The domain and deployment are owner-confirmed, but a production API/search smoke test was not independently run in this session. No `pages.yml` is required.

## Latest Vercel build failure and correction (0.5.1)

- Vercel's production build for commit prefix `21558c3` compiled the Next.js bundle successfully, then failed during TypeScript checking. It reported two strict typing errors in `src/app/search/page.tsx`: the selected region was inferred as `string` rather than `SearchRegion`, and the Yonkers/New Jersey `sourceLinks` conditional inferred optional `undefined` keys instead of `Record<string, string>`.
- Corrected the search page by importing `SearchRegion`, typing `regionLabels` as `Record<SearchRegion, string>`, and declaring the parsed route region as `SearchRegion`. Corrected the search service by explicitly typing the selected jurisdiction's source-link map as `Record<string, string>` before returning it. No type suppression or compiler relaxation was added.
- Incremented the application/package release to `0.5.1-typescript-search-fix`. The Vercel log proves commit `21558c3` was the build input; the full base SHA was not resolved in this sandbox and is not an update gate.
- The exact code fix is expected to remove the two reported compiler errors. A full `npm run typecheck` and `npm run build` still must pass in Vercel after this ZIP is imported; those results are not claimed in advance.

## Historical visual redesign and search UX — 0.6.0 (superseded by 0.7.0)

- Applied a Hallmark-inspired redesign direction: a restrained municipal public-record desk using editorial display typography, archival blue, neutral surfaces, fine rules, and data-led layouts. A companion anti-slop audit was translated into a project-specific `DESIGN.md` contract and UI regression tests; the external Avoid AI Design scanner and Hallmark browser linter were not run in this sandbox.
- Replaced the forest/lime palette, decorative grid/orbs, oversized split hero treatment, repeated rounded panels, and numbered feature tiles. The new homepage makes address search the primary action and presents active public-record types in a plain ledger.
- Simplified the wordmark and navigation; removed decorative icon treatment; updated page metadata, source directory presentation, about page, and responsive layout.
- This prior 0.6.0 state was superseded by release 0.7.0: address suggestions now support NYC, Yonkers, and New Jersey, while live building-condition records remain NYC-only.
- Search results now provide an editable address field at the top, use the searched address in the page heading, remove the duplicate address summary, and retain the existing HPD/DOB connectors, records, source links, status reporting, query-cap disclosures, and complaint/violation caveats.
- Homepage source links now prioritize active NYC HPD/DOB source groups rather than future parcel/ownership datasets. Ownership, LLC, and portfolio research remain deferred.
- Updated `package.json` and `src/lib/release.ts` to `0.6.0-municipal-record-desk`. Added `DESIGN.md` and `tests/design-contract.test.mjs` to protect visual principles and renter-search functionality.
- The redesign changes presentation and truthful coverage messaging; it does not claim to improve data matching or add a new data source. The next work priority remains live-search validation and address-matching quality.

## Verification baseline for release 0.5.0

See `docs/operations/LAST_DELIVERY.json` for the exact archive manifest and checks. This code snapshot has passing Node connector/source tests and ZIP-importer tests, plus TypeScript/TSX syntax validation. Full TypeScript typecheck and Next.js production build are not verified because project dependencies are unavailable in the sandbox. Real Socrata responses, production Vercel deployment, visitor searches, and Neon migration are not verified.

## Next engineering priorities

1. Import this redesign delta, verify the GitHub Actions commit, then confirm Vercel automatically deploys the new `main` commit to `https://own-r.vercel.app`; check `/api/health`.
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
