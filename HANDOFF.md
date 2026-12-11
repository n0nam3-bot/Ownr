# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Current base release:** `0.13.0-socrata-history-pagination` (confirmed by the Vercel build at commit `e0b94f0`)
**Prepared release:** `0.13.1-search-service-typescript-fix`
**Base commit:** `e0b94f0` (abbreviated SHA from the supplied Vercel build log; full SHA unavailable here and not an import gate).

## Product rules

- Free, accountless renter research. Core searches and public-record results remain available without a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel and permit records are supporting evidence. Ownership research remains deferred.
- Never infer that a property is safe from missing, capped, stale, redacted, inaccessible, or unavailable public records.

## Current jurisdiction state

- **NYC:** Read-only HPD housing-condition and DOB complaint/enforcement searches. HPD complaints remain distinct from formal violations; DOB complaints remain separate from DOB enforcement. NYC history now uses source-side pages and separate aggregate counts. Public dates use `MM/DD/YYYY`; original agency status and descriptions are preserved.
- **Yonkers:** Read-only Westchester County GIS parcel lookup plus official City/assessment links. City complaints and violations are not integrated inline. Do not scrape or reverse-engineer CitySquared.
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history. Complaints, municipal code violations, and individual inspection reports are not connected statewide. Do not represent permit history as condition history.

## Current deployed-source baseline 0.13.0 — source-side NYC history pagination

The owner confirmed 0.12.1 was uploaded; Vercel subsequently built commit `e0b94f0` as `ownr@0.13.0`. This proves the 0.13.0 importer commit reached Vercel. The optimized bundle compiled, but TypeScript failed in `src/lib/search/service.ts`.

## Prepared release 0.13.1 — search-service TypeScript correction

- Safely default optional HPD and DOB `limitations` arrays to `[]` before filtering or spreading.
- Narrow the HPD discriminated result union before reading success-only `sources` and `limitations`. Invalid-query results preserve the existing response contract with `dob: null`, empty `sources` and `limitations`, region, coverage and message metadata.
- No connector, query, pagination, source-mapping, history-window, address-normalization, or UI behavior is changed by this patch.
- The strict isolated TypeScript check for `src/lib/search/service.ts` passes; the existing Node regression suite passes 67/67. A complete repository typecheck and Next.js build must still be confirmed by Vercel.

## Retained 0.13.0 source-side NYC history pagination behavior

- HPD violations and complaint-problem searches initially request the 25 newest rows **per matched HPD Building ID**. Per-building fan-out prevents a high-volume building from consuming another matched building's first-page allowance.
- HPD subsequent-page requests require the exact verified numeric HPD Building ID and apply it as an additional source-side predicate. A page cannot silently mix rows from a neighboring or separately matched building.
- DOB complaints and each of the three DOB enforcement datasets initially request their 25 newest matching rows. DOB enforcement pages request 25 rows from each of the three separate datasets, merge by record family, and retain source-type labels and duplicate caveats.
- Source queries apply stable newest-first `$order` before `$limit` and `$offset`. Stable identifier tie-breakers are added for repeatable page boundaries.
- Later pages are fetched from NYC Open Data only when a visitor requests them through `POST /api/search/history-page`; the browser does not download all history at initial search time.
- All-time totals are calculated separately: HPD grouped aggregates provide per-building violation/complaint counts and known status/class summaries; DOB datasets use separate `count(*)` queries. If an aggregate fails or reaches its group safety limit, the relevant total is unknown—not estimated from the first page. Page-level source outages are checked independently: HPD and DOB complaint failures are retryable, and partial DOB enforcement pages keep successful source rows while disclosing unavailable datasets and preserving official source links.
- Each source uses 25-row source pages and an offset safety boundary of 49,975 (up to 50,000 rows per source/building including the initial page). Older agency rows beyond this ceiling remain available from the official source and are disclosed as a limit. This is offset pagination, not a durable cursor or permanent archive.
- Existing five-year history presentation remains a display filter only. Older open, unresolved, unknown-status, and undated records stay visible. Older explicitly closed/resolved items remain reachable through “All available history.”
- ECB/OATH summonses remain associated with the searched subject building only through HPD-verified BINs. Respondent addresses are never used as property matches.
- Jurisdiction adapters remain separate. Yonkers and New Jersey are not passed through NYC's Socrata pagination layer.

## Previous address and jurisdiction invariants retained

- The shared normalizer in `src/lib/geocoding/subaddress-normalize.mjs` removes explicit apartment, apt, unit, suite, room, floor, level, ordinal-floor, named-floor, and hash-unit suffixes globally for NYC, Yonkers, and New Jersey.
- Preserve locality, municipality, borough, state, and ZIP text after the removed subaddress. Do not delete agency-provided apartment values from source records.
- A Palisades Park query must not be redirected to Leonia. NJGIN suggestions are address candidates, not proof of parcel or condition-record coverage.
- NJ parcel lookup uses situs address and municipality fields only. Owner names and owner mailing-address fields remain excluded; preserve Daniel's Law redactions.
- NJ DCA permit history is joined by exact Treasury/MOD-IV municipality code plus block and lot. It is not a complaints, violations, or inspection feed.

## NJ source boundaries

- `PROP_LOC` is the NJ parcel situs-address field; `MUN_NAME` is the municipality. Never query or display owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names.
- DCA construction-permit records have no property street address. Join rows only by NJGIN four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA's `comu` field is not a parcel join key.
- `GIS_PIN` is preferred for parcel identity. `PIN_NODUP` may contain `XXXNLL` for a non-unique PAMS PIN and must not be presented as a unique parcel ID.
- DCA rows are tax-lot context; they have no unit qualifier. Do not attribute a permit to a particular apartment or condo unit.
- DCA's monthly dataset is raw/unaudited, covers most but not all municipalities, has a review lag, and is purged after 60 months. A capped, empty, or unavailable response is not a clean-history finding.
- The NJ DCA Bureau of Housing Inspection portal and municipal property-file/OPRA paths are manual sources only. Do not scrape them or claim automated coverage.

## Data-integrity and trust invariants

- Keep jurisdiction-specific source adapters, result models, and renderers separate.
- Never invent records, dates, statuses, property details, coverage, or zero-history/safe conclusions. Missing, capped, stale, inaccessible, or unavailable source data is disclosed as incomplete/unknown.
- Keep complaints/reports separate from agency-issued violations, inspections, permits, and enforcement. Preserve source wording, source IDs, links, dates, and statuses.
- HPD complaint rows are problem-level; distinct complaint IDs and problem-row totals are different measures.
- DOB BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses remain distinct datasets and are not a homogeneous violation total. Similar records can overlap across datasets.
- HPD paging is scoped by exact verified Building ID. DOB ECB matching remains BIN-only through an HPD-linked subject building.
- All-time agency counts are separate from loaded page counts and from the five-year visible period. If counts cannot be verified, show unknown.
- A 50,000-row per-source offset safety limit is a retrieval boundary, not a claim that the agency has no older records.
- Do not create safe/unsafe, pass/fail, landlord, or property scores.
- Do not scrape or reverse-engineer CitySquared or the NJ DCA BHI portal. Ownership research remains deferred.

## Immediate verification for this delivery

1. Upload only the **new 0.13.1 correction ZIP** to `uploads/` using GitHub's web UI. Do not re-upload 0.12.1 or 0.13.0. Upload the ZIP without extracting it.
2. Confirm the importer succeeds and inspect its new commit. Vercel Git integration handles deployment.
3. Require `npm run typecheck`, `npm test`, and `npm run build` to pass before calling 0.13.1 deployed. The known 0.13.0 TypeScript errors are addressed in this correction; any additional errors in the full repository must be handled before release approval.
4. Test a high-volume Bronx building: confirm only 25 newest rows per HPD card load initially, totals are separate, and subsequent pages append newest-first without duplicates or cross-building rows.
5. Test a multiple-building HPD address: each matched building must have its own first 25 rows and its own Building ID-scoped pages.
6. Test HPD complaint pages and all four DOB dataset queries. Confirm the DOB enforcement card keeps civil penalties, safety violations, and OATH/ECB record types distinct.
7. Verify page offsets 25, 50, and the 49,975 ceiling, plus source outage/count-unknown behavior. Verify no false zero or clean-history result appears when a page or aggregate is unavailable.
8. Confirm live Vercel queries, source ordering, cache behavior, and production health. This sandbox could not run the complete Next.js build or live agency requests.

## Repository and owner workflow

- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapping folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.
