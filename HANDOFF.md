# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Current prepared release:** `0.10.0-nj-parcel-permit-search`
**Baseline source reference:** `243a4963b00c27c013d9cbc163154899d016d797` (informational; check latest `main` before any later delivery)
**Product rule:** Free, accountless renter research. Complaints, violations, inspections, and enforcement are the primary product goal; parcel and permit records are supporting evidence. Ownership research remains deferred.

## Current state

- **NYC:** Existing read-only HPD housing-condition and DOB complaint/enforcement searches. HPD complaints remain distinct from formal violations. DOB complaints and DOB enforcement remain separate. Public dates use `MM/DD/YYYY`; records are newest first.
- **Yonkers:** Read-only Westchester County GIS Yonkers Tax Parcels layer 483 lookup plus official City/assessment links. This verifies parcel information only. City complaints and violations are not integrated inline; do not scrape or reverse-engineer CitySquared.
- **New Jersey:** New statewide server-side lookup implemented for NJGIN parcel matches and NJ DCA construction-permit/certificate rows. The route is `/new-jersey-search`; the shared search form routes NJ searches there. Parcel and permit connectors remain `in_progress` until Vercel deployment and representative live searches are verified.
- **NJ coverage boundary:** This release does **not** retrieve building complaints, municipal code violations, or individual inspection reports. NJ DCA's BHI public property-search portal and municipal property-file/OPRA paths are linked as manual research sources, not presented as automated feeds.
- Ownr remains free and does not require visitor accounts. Do not introduce owner, LLC, deed, portfolio, or monitoring features ahead of dependable renter-history coverage.

## 0.10.0 New Jersey parcel and permit search

- This delivery also includes the 0.9.1 Yonkers/NYC TypeScript correction and its focused regression test, because the prior ZIP import was not independently confirmed. This release must not depend on that earlier upload having landed.
- `YonkersParcelResult` uses the connector's awaited return type rather than an `Extract` that collapsed to `never`; NYC HPD rows are filtered to `NycHpdProperty` before rendering.
- Address lookup uses NJGIN statewide parcels. Query only `PROP_LOC` (property situs) and `MUN_NAME` (municipality), never owner mailing-address fields such as `ST_ADDRESS`, `CITY_STATE`, or `ZIP5`; never request owner-name fields.
- The DCA construction-permit dataset has no property street address. Its rows are joined only by NJGIN's four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact tax `block` and `lot`. DCA's separate `comu` field is not a parcel join key.
- `GIS_PIN` is preferred as the parcel identifier. `PIN_NODUP` may contain the `XXXNLL` marker for a non-unique PAMS PIN and must not be used as a parcel ID in that case.
- Original DCA permit status, status description, permit type, permit number, source record ID, permit date, and certificate date are preserved. Dates display as `MM/DD/YYYY`.
- DCA rows are tax-lot-level context. The source has no unit qualifier, work description, owner name, or situs address; do not attribute a tax-lot permit to a specific condo/apartment unit.
- DCA describes its monthly data as raw and unaudited, covering most but not all municipalities, not yet reviewed for the latest two months, and purged after 60 months. A capped, empty, or unavailable response must never be described as a complete or clean history.
- The BHI program is limited by statute/program scope, generally hotels and multiple dwellings of three or more units subject to exemptions and local cooperative arrangements. Ownr links its official property search, program information, and public property list, but does not scrape the portal or claim automated BHI coverage.
- New Jersey municipal construction-code rules require local property files by block/lot that may include permit applications, inspection reports, and correspondence. Municipality-level complaint/violation connectors remain future work and must use a documented feed or lawful public-record process.

## Immediate next steps

1. Upload the prepared delta ZIP into `uploads/` using GitHub's web UI. Upload the ZIP without extracting it. The installed importer validates and extracts repository-relative files, then commits them to `main`.
2. Confirm the import job succeeds and inspect the commit that the importer creates. Vercel Git integration should then build from that commit.
3. Require `npm run typecheck`, `npm test`, and `npm run build` to pass before calling this release deployed. This sandbox validated the focused NJ tests and TSX syntax, but did not run the full repository typecheck/build.
4. After deployment, check `https://own-r.vercel.app/api/health` and test representative addresses in Fort Lee, Jersey City, a municipality with a known permit row, and a municipality with limited/no DCA coverage.
5. Validate NJGIN situs address/municipality, MOD-IV code, block/lot/qualifier, parcel ID, DCA join key, source-status fidelity, date display, duplicates, cache/timeout behavior, caps, no-match, and source-unavailable states.
6. Confirm the direct DCA BHI property search works as a manual source. Do not promote BHI to an automated connector without documented access and source validation.
7. Keep NJGIN and DCA catalog status `in_progress` until live Vercel queries, source values, freshness behavior, and representative matching are confirmed. Keep NJ complaints, violations, and inspections explicitly pending.

## Repository and owner workflow

- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapping folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.

## Data-integrity and trust invariants

- Keep jurisdiction-specific source adapters, result models, and renderers separate.
- Never invent records, dates, statuses, property details, coverage, or zero-history/safe conclusions. A missing, capped, stale, inaccessible, or unavailable source is disclosed as incomplete/unknown.
- Keep complaints/reports separate from agency-issued violations, inspections, permits, and enforcement. Preserve source wording, source IDs, links, dates, and statuses.
- For NYC, HPD Class A is non-hazardous, Class B hazardous, Class C immediately hazardous, and Class I an order/information notice. Explain Class C correction timing by condition; do not invent a universal deadline. `RentImpairing` is an HPD source designation, not a current inspection or independent legal advice.
- Do not create safe/unsafe, pass/fail, landlord, or property scores.
- Yonkers GIS results exclude `OWNERNAME` and `OWNERADDRESS`. Translate only verified New York property class `411` to Apartments; unknown codes remain unknown.
- NJGIN query fields exclude `OWNER_NAME`, `ST_ADDRESS`, `CITY_STATE`, and `ZIP5`. `PROP_LOC` is the situs-address field; the excluded mailing-address fields must never be used for property matching or display. Preserve Daniel's Law redactions.
- NJ DCA permit matching uses `treasurycode + block + lot`, not `comu`. Do not drop leading zeros or coerce tax block/lot into numeric values. Do not assign a tax-lot permit to a specific unit when the source has no qualifier.
- Do not scrape or reverse-engineer CitySquared or the DCA BHI portal. Official manual links do not equal automated ingestion.
- Do not query HPD registration/contact data for renter history. Ownership research is deferred.

## Technical limitations and roadmap

- NYC HPD/DOB lookups are read-only; source rows are not persisted in Neon. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.
- Address ranges, spelling variations, records without stable identifiers, and agency datasets outside active connectors may be missed.
- NJ DCA permit data has no street address or work description, excludes some municipalities, may be two months behind review, and purges after 60 months. The tax-lot join is not unit-specific.
- New Jersey complaint, code-violation, inspection, and broader enforcement coverage requires municipality-level source research and verified public interfaces. Yonkers City history requires an officially supported source interface/export.
- Live production verification remains pending this ZIP import and Vercel deployment. Mocked tests are not live source verification.

## Delivery rules

- Every delivery is a fresh delta against the latest available `main`.
- Update this root `HANDOFF.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json` whenever application behavior changes. Update `PROJECT_MAP.md` and `docs/product/ROADMAP.md` when source/route/test coverage changes; update `src/lib/release.ts` for behavior changes.
- Ordinary ZIPs contain full replacement files at repository-relative paths, not patch fragments. Do not include workflow files.
- Run focused tests and syntax/type checks that are available. Clearly distinguish isolated checks from the full project typecheck/build and from live production verification.
