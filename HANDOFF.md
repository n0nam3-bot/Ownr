# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Prepared release:** `0.11.0-history-paging-nj-reliability`
**Current confirmed public-main baseline:** `243a4963b00c27c013d9cbc163154899d016d797` (traceability only; re-check the latest `main` before future work)
**Product rule:** Free, accountless renter research. Complaints, violations, inspections, and enforcement are the primary product goal; parcel and permit records are supporting evidence. Ownership research remains deferred.

## Current state

- **NYC:** Existing read-only HPD housing-condition and DOB complaint/enforcement searches. HPD complaints remain distinct from formal violations. DOB complaints and DOB enforcement remain separate. Public dates use `MM/DD/YYYY`; records are newest first. Large result lists now render in batches of 25 rather than mapping every row into the DOM.
- **NYC history window:** Five years is the default view. Users can select 12 months, 3 years, 5 years, 7 years, or all returned history. Old records are not deleted: an old row remains in recent views unless its agency status explicitly says it is closed/resolved. Unknown statuses and missing/invalid dates remain visible. Agency totals are kept distinct from filtered rows.
- **NYC performance boundary:** The 25-row control is client-render paging over the existing bounded connector response. HPD can return up to 5,000 rows per relevant query and DOB sources retain per-source caps. This release fixes the previous thousands-of-hidden-elements rendering problem, but does not implement true server-side cursor pagination or reduce all source-response payloads. Upstream DOB ordering/cap behavior still needs audit.
- **Yonkers:** Read-only Westchester County GIS Yonkers Tax Parcels layer 483 lookup plus official City/assessment links. This verifies parcel information only. City complaints and violations are not integrated inline; do not scrape or reverse-engineer CitySquared.
- **New Jersey:** A dedicated `/new-jersey-search` route looks up NJGIN parcels and joins NJ DCA construction-permit/certificate rows by exact Treasury/MOD-IV municipality code, block, and lot. Common comma-free manual inputs are accepted. Municipality fallback is exact-filtered so a same-numbered property in another town is not substituted. NJ DCA results are capped at 150 and rendered in batches of 25.
- **NJ coverage boundary:** The NJ connector does **not** retrieve statewide building complaints, municipal code violations, or individual inspection reports. DCA permits/certificates are not condition records. Its raw monthly data covers most, not all, municipalities, is reviewed with a delay, and purges rows after 60 months. The DCA Bureau of Housing Inspection portal and municipal files remain manual research paths, not automated feeds.
- **Release/import status:** This 0.11.0 ZIP is prepared but not uploaded/imported. No Vercel production build or live NJGIN/DCA request has been verified in this sandbox. Keep source status `in_progress` until production checks pass.
- Ownr remains free and does not require visitor accounts. Do not introduce owner, LLC, deed, portfolio, or monitoring features ahead of dependable renter-history coverage.

## 0.11.0 — Search performance, historical views, NJ reliability

- Replaces the prior HPD violation/complaint pattern that rendered ten rows plus every remaining record inside collapsed `<details>` blocks. `HistoryPager` renders 25 rows at a time; DOB cards use the same paged component while keeping complaints and enforcement separate.
- Adds `history-window.mjs`: 12-month / 3-year / 5-year / 7-year / all views, with five years selected by default. Only older records with an explicit closed/resolved status are excluded from a recent period. Open, unresolved, unknown-status, and undated rows stay visible.
- Retains the agency all-time count cards and labels the date-filtered row count separately. A capped or unavailable source remains an incomplete result, not zero history.
- Adds a 25-at-a-time permit renderer to the NJ route and lowers the DCA request cap to 150 rows, ordered by permit date descending. A cap is disclosed as partial.
- Extends NJ manual address parsing to support inputs such as `475 Grand Ave Palisades Park NJ` and the same input with ZIP, without requiring commas.
- Widens the municipality predicate to handle common official borough suffix/prefix forms, then exact-filters all returned situs addresses and normalized municipalities. If the primary municipality-scoped query returns no verified parcel, a street-only fallback is run and exact-filtered to the requested town. Never substitute Leonia or another municipality for Palisades Park.
- Adds one bounded retry for HTTP 429/502/503/504. Network exceptions and timeouts are not retried indefinitely. The NJ result route declares a 30-second maximum duration; hosting-plan limits still apply.
- Includes the prior prepared 0.10 NJ connector files and 0.9.1 Yonkers/NYC TypeScript correction because neither prior import was independently confirmed. This delivery must be treated as the combined full-file replacement delta against the current public 0.9.1 baseline.
- Focused tests cover the five-year filter and retention rules, input parsing, exact municipality matching/fallback, no false parcel substitution, and paged-result structure.

## Remaining technical debt / immediate next steps

1. Upload this ZIP to `uploads/` through GitHub's web UI; do not extract it. Confirm the existing importer run passes and the resulting commit is created.
2. Run the actual repository `npm run typecheck`, `npm test`, and `npm run build` through the resulting GitHub/Vercel pipeline. This sandbox could not clone the repository or install all Next.js dependencies, so syntax-only/fixture checks are not a substitute.
3. Verify Vercel production health and live searches after import. Test Bronx properties with very large HPD/DOB histories and confirm only 25 rows are initially rendered, load-more works, the date filter does not hide old open/unknown rows, and the browser remains responsive.
4. Test NJ inputs including `475 Grand Ave Palisades Park NJ 07650`, comma-separated variants, Fort Lee, Jersey City, and Leonia. Verify official NJGIN result municipality, property situs, MOD-IV code, block/lot and DCA join. This delivery includes fixture tests only; it does not assert that the live Palisades Park record has now been found.
5. Review actual source query duration, timeout rates, cache behavior, and `maxDuration` compatibility on the deployed Vercel plan. The one retry is only for 429/502/503/504; timed-out requests remain unavailable and must be reported honestly.
6. Build true source-side cursor/offset pagination for HPD and DOB, and audit DOB `$order` use before limits. Client display paging reduces DOM creation but still transfers the current bounded result arrays.
7. Do not claim the 5,000 HPD / 750 DOB source caps are complete histories. Consider verified source-side counts and newest-first query ordering where supported; report all truncation.
8. Continue NJ municipal complaint, violation, inspection, and enforcement integrations only through official supported feeds or lawful records access. Yonkers CitySquared remains external until a documented public query API or supported export is verified.

## Repository and owner workflow

- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapping folder. The owner uploads the ZIP itself to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.

## Data-integrity and trust invariants

- Keep jurisdiction-specific source adapters, result models, and renderers separate.
- Never invent records, dates, statuses, property details, coverage, or zero-history/safe conclusions. A missing, capped, stale, inaccessible, or unavailable source is disclosed as incomplete/unknown.
- Keep complaints/reports separate from agency-issued violations, inspections, permits, and enforcement. Preserve source wording, source IDs, links, dates, and statuses.
- The recent-history selector is a presentation filter only; it does not delete, overwrite, or change the agency record. A record is eligible for exclusion from a recent window only when it has a valid older date and an explicit resolved/closed status. Unknown status and missing dates are retained.
- Limit initial rendered history to 25 records per card. Do not render additional rows hidden inside `<details>`. “Load more” reveals another 25.
- State clearly that client-render paging is not source-side cursor paging. Retain the connector's source caps and truncation warnings until source-side pagination is implemented and verified.
- For NYC, HPD Class A is non-hazardous, Class B hazardous, Class C immediately hazardous, and Class I an order/information notice. Explain Class C correction timing by condition; do not invent a universal deadline. `RentImpairing` is an HPD source designation, not a current inspection or independent legal advice.
- Do not create safe/unsafe, pass/fail, landlord, or property scores.
- Yonkers GIS results exclude `OWNERNAME` and `OWNERADDRESS`. Translate only verified New York property class `411` to Apartments; unknown codes remain unknown.
- NJGIN query fields exclude `OWNER_NAME`, `ST_ADDRESS`, `CITY_STATE`, and `ZIP5`. `PROP_LOC` is the situs-address field; excluded mailing-address fields must never be used for property matching or display. Preserve Daniel's Law redactions.
- NJ parcel identity uses a jurisdiction-specific identifier. Prefer `GIS_PIN`; do not treat `PIN_NODUP = XXXNLL` as a unique parcel ID. Preserve block, lot, qualifier, and MOD-IV code as strings.
- NJ DCA permit matching uses `treasurycode + block + lot`, not `comu`. Do not drop leading zeros or coerce tax block/lot into numbers. Do not assign a tax-lot permit to a specific unit when the source has no qualifier.
- NJ parcel matches must be exact-filtered by normalized municipality and property situs even after a broad fallback. Never return a nearby municipality's same-numbered address as the requested property.
- Do not scrape or reverse-engineer CitySquared, NJ DCA BHI, or municipal portals. Official manual links do not equal automated ingestion.
- Do not query HPD registration/contact data for renter history. Ownership research is deferred.

## Delivery rules

- Every delivery is a fresh delta against the latest available `main`.
- Update this root `HANDOFF.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json` whenever application behavior changes. Update `PROJECT_MAP.md` and `docs/product/ROADMAP.md` when source/route/test coverage changes; update `src/lib/release.ts` for behavior changes.
- Ordinary ZIPs contain full replacement files at repository-relative paths, not patch fragments. Do not include workflow files.
- Run focused tests and syntax/type checks that are available. Clearly distinguish isolated checks from the full project typecheck/build and from live production verification.
