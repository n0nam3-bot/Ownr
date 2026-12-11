# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Prepared release:** `0.12.1-global-subaddress-normalization`
**Observed baseline:** Public raw `main` still identifies release `0.10.0-nj-parcel-permit-search`; a full current commit SHA could not be independently verified because GitHub Git transport was unavailable in the sandbox. This delivery consolidates the unconfirmed 0.11.0 and 0.12.0 changes plus the global normalization correction. It must be imported as one archive unless the owner confirms those prior releases were already imported.

## Product rules

- Free, accountless renter research. Core searches and public-record results remain available without a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel and permit records are supporting evidence. Ownership research remains deferred.
- Never infer that a property is safe from missing, capped, stale, redacted, inaccessible, or unavailable public records.

## Current jurisdiction state

- **NYC:** Read-only HPD housing-condition and DOB complaint/enforcement searches. HPD complaints remain distinct from formal violations; DOB complaints remain separate from DOB enforcement. Public dates use `MM/DD/YYYY`; original agency status and descriptions are preserved.
- **Yonkers:** Read-only Westchester County GIS parcel lookup plus official City/assessment links. City complaints and violations are not integrated inline. Do not scrape or reverse-engineer CitySquared.
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history. Complaints, municipal code violations, and individual inspection reports are not connected statewide. Do not represent permit history as condition history.

## Prepared release 0.12.1 — global parent-building normalization

- The shared normalizer in `src/lib/geocoding/subaddress-normalize.mjs` removes explicit apartment, apt, unit, suite, ste, room, rm, floor, fl, level, ordinal-floor, named-floor, and hash-unit suffixes.
- This is **global behavior** for NYC, Yonkers, and New Jersey. It is not an NJ-only rule.
- The shared search form normalizes before jurisdiction detection, autocomplete requests, NJ suggestion matching, and final navigation.
- The address-suggestions API normalizes every provider query before calling NJGIN or Photon.
- The cross-jurisdiction search service normalizes again before NYC HPD/DOB or Yonkers parcel lookup. The NJ parcel connector normalizes direct search requests before parsing them.
- The visitor's typed value remains visible while typing. When an explicit subaddress is detected, Ownr explains that the lookup is building-level. Returned suggestions display the parent building address; selecting one replaces the input with that normalized address.
- Locality, municipality, state, and ZIP text following the subaddress marker are retained. A Palisades Park query must not be redirected to Leonia.
- Search input is building-level, but original apartment fields supplied by source records remain intact where relevant. The normalizer must not delete apartment values from agency record rows.
- NYC history presentation retains 25-row incremental rendering and the five-year default. Older open, unresolved, unknown-status, and undated records remain visible; 12-month, 3-year, 7-year, and all-returned-history views remain available.
- NJGIN's live response and the target Palisades Park parcel result remain pending production verification. A suggestion is not proof of parcel or condition-record coverage.

## NJ source boundaries

- `PROP_LOC` is the NJ parcel situs-address field; `MUN_NAME` is the municipality. Never query or display owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names. Respect Daniel's Law redactions.
- The DCA construction-permit dataset has no property street address. Join rows only by NJGIN four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA's separate `comu` field is not a parcel join key.
- `GIS_PIN` is preferred for parcel identity. `PIN_NODUP` may contain `XXXNLL` for a non-unique PAMS PIN and must not be presented as a unique parcel ID.
- DCA rows are tax-lot context; they have no unit qualifier. Do not attribute a permit to a particular apartment or condo unit.
- DCA describes its monthly dataset as raw/unaudited, covering most but not all municipalities, subject to a review lag, and purged after 60 months. A capped, empty, or unavailable response is not a clean-history finding.
- The NJ DCA Bureau of Housing Inspection portal and municipal property-file/OPRA paths are manual sources only. Do not scrape them or claim automated coverage.

## Address-discovery and normalization invariants

- Apply shared subaddress normalization before geocoding, region inference, manual search routing, and jurisdiction-specific address parsing for **all supported jurisdictions**.
- Strip only explicit subaddress markers and their values; do not strip ordinary street/locality words or infer a unit from an unmarked number.
- Preserve locality, municipality, borough, state, and ZIP text after the removed segment. `475 Grand Ave Apt 2A Palisades Park NJ 07650` becomes a building search for `475 Grand Ave Palisades Park NJ 07650`.
- If a user enters an apartment, unit, suite, room, or floor, suggestions should display the main building address. Building/parcel-level public records are not proof of conditions in a specific unit.
- Do not erase apartment values that the public agency itself supplies on individual HPD complaint/violation records.
- Keep the selected jurisdiction in every address suggestion. Automatic NJ routing requires an NJ suggestion whose street and locality match the current query.
- For `region=all`, NJ results must not hijack a query containing an explicit NYC borough, New York, or Yonkers locality.
- Do not automatically substitute a different municipality. In particular, a Palisades Park query must not be redirected to Leonia.
- Keep manual entry available when a geocoder is unavailable. A geocoder suggestion is an address match, not proof that every records source covers the property.

## Immediate verification

1. Upload this consolidated ZIP to `uploads/` using GitHub's web UI. Upload the ZIP without extracting it.
2. Confirm the importer succeeds and inspect the commit it creates. Vercel Git integration handles deployment.
3. Require `npm run typecheck`, `npm test`, and `npm run build` to pass before calling this release deployed.
4. Test unit/floor normalization through autocomplete and submit for a Bronx address, a different NYC borough, a Yonkers address, and New Jersey. Include `Apt 2A`, `Unit 3B`, `Suite 200`, `#3B`, `2nd Floor`, `Floor 3`, and `Ground Floor` variants.
5. Confirm the result/suggestion is the parent building while locality/state/ZIP remain unchanged. Confirm NYC/NYC borough, Yonkers, and NJ routes remain isolated.
6. Test `475 Grand Ave, Palisades Park, NJ 07650` and its unit/floor variants. Confirm the municipality is Palisades Park, not Leonia. Do not claim a live Palisades Park parcel match until NJGIN parcel results actually return it.
7. Verify large Bronx history stays responsive, 25-row paging works, the five-year default preserves old unresolved items, and DOB source caps are disclosed.

## Repository and owner workflow

- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapping folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.

## Data-integrity and trust invariants

- Keep jurisdiction-specific source adapters, result models, and renderers separate.
- Never invent records, dates, statuses, property details, coverage, or zero-history/safe conclusions. Missing, capped, stale, inaccessible, or unavailable source data is disclosed as incomplete/unknown.
- Keep complaints/reports separate from agency-issued violations, inspections, permits, and enforcement. Preserve source wording, source IDs, links, dates, and statuses.
- For NYC, retain official HPD class meanings and source-provided rent-impairing designations without presenting them as current inspections or legal advice.
- Do not create safe/unsafe, pass/fail, landlord, or property scores.
- NJ parcel query fields exclude `OWNER_NAME`, `ST_ADDRESS`, `CITY_STATE`, and `ZIP5`. Preserve Daniel's Law redactions.
- NJ DCA permit matching uses `treasurycode + block + lot`, not `comu`. Preserve text identifiers and leading zeros. Never assign a tax-lot permit to an apartment unit when the source has no qualifier.
- Do not scrape or reverse-engineer CitySquared or the DCA BHI portal. Do not query HPD registration/contact data for renter history. Ownership research is deferred.
