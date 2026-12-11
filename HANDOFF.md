# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Prepared release:** `0.12.0-nj-official-address-resolution`
**Baseline:** Latest publicly accessible raw `main` snapshot reviewed on 2026-12-10. A current full commit SHA could not be independently verified because GitHub Git transport was unavailable in the sandbox. Any SHA in older delivery metadata is informational only.

## Product rules

- Free, accountless renter research. Core searches and public-record results must remain available without a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel and permit records are supporting evidence. Ownership research remains deferred.
- Never infer that a property is safe from missing, capped, stale, redacted, inaccessible, or unavailable public records.

## Current jurisdiction state

- **NYC:** Existing read-only HPD housing-condition and DOB complaint/enforcement searches. HPD complaints remain distinct from formal violations; DOB complaints remain separate from DOB enforcement. Display public dates as `MM/DD/YYYY` and preserve agency status/description.
- **Yonkers:** Read-only Westchester County GIS parcel lookup plus official City/assessment links. City complaints and violations are not integrated inline. Do not scrape or reverse-engineer CitySquared.
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history exist in the current source tree. Complaints, municipal code violations, and individual inspection reports are not connected statewide.

## 0.12.0 — New Jersey address resolution

- Add NJGIN's official `NJ_Geocode` service as a primary New Jersey address-suggestion provider. Photon remains available for NYC/Yonkers and as a secondary suggestion source.
- Automatic-area searches may route to `/new-jersey-search` when the official NJ geocoder returns a street-and-municipality match to the submitted address. Do not route an NYC/Yonkers query to NJ solely because of a coincidental street-name match.
- Normalize apartment, unit, suite, floor, and `#` suffixes before New Jersey building/parcel lookup. Preserve the municipality text after the unit marker. Suggestions should display the parent building address, not an apartment-specific parcel match.
- NJ parcel and DCA permit matching remain building/tax-lot level. Do not imply that a parcel or permit record applies to a specific apartment or floor.
- Do not automatically substitute a different municipality. In particular, a Palisades Park query must not be redirected to Leonia.
- NJ geocoding metadata says the state service supports suggestions/autocomplete and subaddress-related matching, but the service's live response and the target property's parcel result have not been verified from this sandbox. Production verification remains pending.

## NJ source boundaries

- `PROP_LOC` is the parcel situs-address field; `MUN_NAME` is the municipality. Never query or display owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names. Respect Daniel's Law redactions.
- The DCA construction-permit dataset has no property street address. Join rows only by NJGIN four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA's separate `comu` field is not a parcel join key.
- `GIS_PIN` is preferred for parcel identity. `PIN_NODUP` may contain `XXXNLL` for a non-unique PAMS PIN and must not be presented as a unique parcel ID.
- DCA rows are tax-lot context; they have no unit qualifier. Do not attribute a permit to a particular apartment or condo unit.
- DCA describes its monthly dataset as raw/unaudited, covering most but not all municipalities, subject to a review lag, and purged after 60 months. A capped, empty, or unavailable response is not a clean-history finding.
- The NJ DCA Bureau of Housing Inspection portal and municipal property-file/OPRA paths are manual sources only. Do not scrape them or claim automated coverage.

## Address-discovery invariants

- Keep the selected jurisdiction in every address suggestion. Automatic NJ routing requires an NJ suggestion whose street and locality match the current query.
- For `region=all`, NJ results must not hijack a query containing an explicit NYC borough, New York, or Yonkers locality.
- Unit/floor normalization must remove only subaddress markers and their values while retaining municipality/state/ZIP text that follows them.
- If a user enters an apartment/floor, return/suggest the main building address. Public parcel and permit results are not unit-level records.
- Keep manual entry available when a geocoder is unavailable. A geocoder suggestion is an address match, not proof that every records source covers the property.

## Immediate verification

1. Upload the prepared ZIP to `uploads/` using GitHub's web UI. Upload the ZIP without extracting it.
2. Confirm the importer succeeds and inspect the commit it creates. Vercel Git integration handles deployment.
3. Require `npm run typecheck`, `npm test`, and `npm run build` to pass before calling this release deployed.
4. After deployment, test `475 Grand Ave, Palisades Park, NJ 07650`, including `Apt 2A`, `Unit 3B`, `#3B`, `2nd Floor`, and `Floor 3` variants. Confirm the suggestion is the parent building address and the parcel municipality is Palisades Park, not Leonia.
5. Test a Leonia address with the same street/house number, an NYC Bronx address, a Yonkers address, and a New Jersey address with no ZIP.
6. Confirm source-level matching, source states, errors/timeouts, manual entry, no-match, and unit/parcel limitations in production. Do not claim a live Palisades Park parcel match until it appears in the returned NJGIN parcel records.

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
