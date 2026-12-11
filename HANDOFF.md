# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Current base release:** `0.13.1-search-service-typescript-fix` (verified from the current `main` package/release markers).
**Prepared release:** `0.14.0-property-type-coverage`
**Base commit:** Not independently resolved in this workspace. A full SHA is informational, never an import gate.

## Product and operating rules

- Free, accountless property-address research. Core searches and public-record results remain available without a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel classifications and construction permits are supporting context, not substitutes for condition history.
- This release expands property **types** (houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial premises) where official assessment sources support classification. It does not add business-directory, current tenant, legal-entity, owner, or beneficial-owner research.
- Never infer that a property is safe from missing, capped, stale, redacted, inaccessible, or unavailable public records.

## Current jurisdiction state

- **NYC:** Read-only HPD housing-condition and DOB complaint/enforcement searches, using source-side pagination and separate aggregate counts. HPD coverage is not a directory of all NYC buildings. DOB address-based sources are queried separately and may provide relevant records for houses and commercial premises. New in 0.14.0: NYC DCP PLUTO tax-lot land-use/building context for supported addresses.
- **Yonkers:** Read-only Westchester County GIS parcel lookup plus official City/assessment links. Existing `PROPERTYCLASS` values are now translated through verified NYS assessment codes for houses, apartments, mixed-use and common commercial uses. City complaints and violations are not integrated inline. Do not scrape or reverse-engineer CitySquared.
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history. Existing MOD-IV property classes are translated for residential, apartment, commercial, and industrial premises. Complaints, municipal code violations, and individual inspection reports are not connected statewide. Do not represent permits as condition history.

## Prepared release 0.14.0 — property-type coverage

- Adds `src/lib/jurisdictions/nyc/pluto.mjs` and declarations. The connector queries official NYC DCP PLUTO dataset `64uk-42ks` for a searched address and selected tax-lot/building fields.
- PLUTO results identify official land-use categories such as one/two-family, multifamily walk-up/elevator, mixed residential/commercial, commercial/office, industrial/manufacturing, and other published uses. Results also include available building class, tax class, BBL/block/lot, units, year built, building count, and floors.
- PLUTO matching requires a resolved borough or five-digit ZIP. Ambiguous NYC address-only input returns `locality_required` instead of attempting a cross-borough search.
- PLUTO queries select only the property-context fields needed by Ownr and deliberately exclude owner-name and owner-address fields. PLUTO is tax-lot level, updated quarterly, and can aggregate multiple structures or uses. It is not a live occupancy, business directory, complaint, violation, inspection, ownership, or safety database.
- Adds shared code translations in `src/lib/property-classification.mjs` for NJ MOD-IV classes, NYS assessment classes used by Yonkers, and NYC PLUTO land-use codes. Unknown codes are not guessed.
- Adds NYC property-context display beside distinct HPD/DOB condition histories; expands Yonkers and NJ parcel class descriptions.
- Does not add new complaint/violation data feeds for houses, commercial properties, NJ municipalities, or Yonkers. NYC DOB address searches are the existing condition-record supplement beyond HPD's scope; jurisdiction limits remain explicit.
- Current source/package baseline is 0.13.1. No full base SHA is asserted. This ZIP is the incremental 0.14.0 delivery and has not yet been imported.

## Retained NYC condition-history behavior

- HPD violations and complaint-problem searches initially request the 25 newest rows per matched HPD Building ID; follow-up pages remain scoped to the exact verified numeric Building ID.
- DOB complaints and three separate DOB enforcement datasets use source-side 25-row pages, stable newest-first order, and separate counts. Civil penalties, DOB NOW safety violations, and OATH/ECB summonses remain distinct.
- Later pages load only after visitor action through `POST /api/search/history-page`. All-time counts are separate from visible pages. Unknown/unavailable counts are not inferred from loaded rows.
- Source-side offset pagination has a 50,000-row per-source/building safety ceiling. It is not a permanent archive or proof that older agency records do not exist.
- Five-year history is a display filter, not a deletion/retention policy. Older open, unresolved, unknown-status, and undated records remain visible.
- ECB/OATH summonses remain associated with the searched subject building only through HPD-verified BINs; respondent addresses are never used as subject-building matches.

## Property type, privacy, and interpretation invariants

- A property class/land-use code describes an assessor/planning classification of a parcel/tax lot. It does not establish current use, occupancy, rental status, tenant identity, business operator, unit-level use, condition, violation history, or safety.
- NYC PLUTO generally has one row per tax lot, with condominium-specific dataset behavior. One tax lot can aggregate multiple buildings or uses. Never attribute tax-lot unit/building facts to a specific apartment, storefront, business, or floor.
- Require borough or ZIP for NYC PLUTO. Never present same-address matches from multiple boroughs as one property.
- HPD applies only within HPD's housing jurisdiction. A missing HPD profile does not mean a house or commercial premises has no DOB or other condition history.
- Business-premises coverage in this release means property-use classification (for example commercial, office, retail, restaurant, hotel, or industrial) where published—not business name or operator lookup.
- Keep all owner-name, owner-mailing, tenant, and legal-entity research deferred. NYC PLUTO queries do not request owner fields. NJGIN queries do not request owner fields and must preserve Daniel's Law redactions.
- Keep complaints/reports separate from agency-issued violations, permits, certificates, inspections, and assessments. Preserve agency wording, dates, IDs, statuses, URLs, and source status.
- Never invent records, dates, statuses, codes, coverage, zero-history, or safe/unsafe conclusions. Unknown, missing, capped, stale, ambiguous, and unavailable results must remain explicit.

## Existing New Jersey source boundaries

- `PROP_LOC` is the NJ parcel situs-address field; `MUN_NAME` is the municipality. Never query or display owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names.
- DCA construction-permit rows have no property street address. Join only by NJGIN four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA `comu` is not a parcel join key.
- `GIS_PIN` is preferred for parcel identity. `PIN_NODUP` may contain `XXXNLL` and must not be presented as a unique parcel ID.
- DCA records are tax-lot context, not unit-specific work. The monthly feed is raw/unaudited, covers most but not all municipalities, has a review lag, and purges rows after 60 months.
- NJ DCA Bureau of Housing Inspection and municipal property-file/OPRA paths remain manual sources. Do not scrape these portals or claim automated coverage.

## Verification required for 0.14.0

1. Upload only the **0.14.0 property-type coverage ZIP** to `uploads/` using GitHub's web UI. Do not re-upload 0.12.1, 0.13.0, or 0.13.1. Upload the ZIP without extracting it.
2. Confirm the importer succeeds and its new commit reaches `main`; Vercel Git integration handles deployment.
3. Require `npm run typecheck`, `npm test`, and `npm run build` to pass before considering the release deployed. Focused Node tests pass 78/78; the complete typecheck/build were not run in this partial workspace.
4. Test NYC one/two-family house, multifamily, mixed-use, commercial/office, and industrial examples with correct borough or ZIP. Confirm PLUTO results and DOB condition history appear separately.
5. Test an NYC address with no borough/ZIP: PLUTO must say locality is required and must not return cross-borough matches. Test a wrong borough and a no-match address.
6. Test NJ class `2`, `4A`, `4B`, and `4C` parcel examples where the source publishes those values. Test Yonkers NYS codes for one-family (`210`), apartments (`411`), restaurant (`421`), and office (`464`) where available.
7. Verify no owner/tenant/business-operator fields are requested or displayed. Verify one tax lot with multiple buildings is clearly described as tax-lot context.
8. Verify unavailable PLUTO does not suppress DOB/HPD results and that a no-PLUTO-match does not become a zero-condition-history statement.
9. Run a high-volume Bronx address through source pagination after deployment; confirm newest-first order, all-time counts, no duplicate/cross-building rows, and responsive loading.

## Repository and owner workflow

- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapper folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.
