# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Inspectable raw-main release marker:** `0.15.0-nyc-dob-permit-co-history` (`package.json` version `0.15.0`; `src/lib/release.ts` carries the same release marker).
**Release verification:** Incomplete. The inspectable raw `main` files contain the 0.15.0 code, but `docs/operations/LAST_DELIVERY.json` still says `pushed_to_github: false` and Vercel deployment is pending. The latest full commit SHA and `git log -1` were not independently retrievable in the review environment. Do not call the release deployed, invent a SHA, or blindly re-upload the 0.15.0 archive.

## Product and operating rules

- Free, accountless property-address research. Core searches and public-record results remain available without a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel classifications and construction permits are supporting context, not substitutes for condition history.
- Property-type coverage includes houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial premises only where official assessment sources support classification. It does not add business-directory, current-tenant, legal-entity, owner, or beneficial-owner research.
- Never infer that a property is safe from missing, capped, stale, redacted, inaccessible, or unavailable public records.

## Current jurisdiction state

- **NYC:** Read-only HPD housing-condition and DOB complaint/enforcement searches, using source-side pagination and separate aggregate counts. HPD coverage is not a directory of all NYC buildings. DOB address-based sources are queried separately and may provide relevant records for houses and commercial premises. NYC DCP PLUTO supplies tax-lot land-use/building context. The 0.15.0 code present in the inspectable raw `main` adds separate DOB NOW/BIS construction-permit and Certificate of Occupancy histories.
- **Yonkers:** Read-only Westchester County GIS parcel lookup plus official City/assessment links. `PROPERTYCLASS` values are translated through verified NYS assessment codes for houses, apartments, mixed-use, and common commercial uses. City complaints and violations are not integrated inline. Do not scrape or reverse-engineer CitySquared.
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history. MOD-IV property classes are translated for residential, apartment, commercial, and industrial premises. Complaints, municipal code violations, and individual inspection reports are not connected statewide. Do not represent permits as condition history.

## Retained property-type coverage — 0.14.0

- `src/lib/jurisdictions/nyc/pluto.mjs` queries official NYC DCP PLUTO dataset `64uk-42ks` for selected tax-lot/building fields.
- PLUTO results identify official land-use categories such as one/two-family, multifamily walk-up/elevator, mixed residential/commercial, commercial/office, industrial/manufacturing, and other published uses. Available fields may include building class, tax class, BBL/block/lot, units, year built, building count, and floors.
- PLUTO matching requires a resolved borough or five-digit ZIP. Ambiguous NYC address-only input returns `locality_required` instead of attempting a cross-borough search.
- PLUTO queries exclude owner-name and owner-address fields. PLUTO is tax-lot level, updated quarterly, and can aggregate multiple structures or uses. It is not a live occupancy, business directory, complaint, violation, inspection, ownership, or safety database.
- Shared code translations in `src/lib/property-classification.mjs` cover NJ MOD-IV classes, NYS assessment classes used by Yonkers, and NYC PLUTO land-use codes. Unknown codes are not guessed.
- Property-use context is displayed separately from condition histories. This release did not add new complaint/violation feeds for houses, commercial properties, NJ municipalities, or Yonkers.

## Retained NYC condition-history behavior

- HPD violations and complaint-problem searches initially request the 25 newest rows per matched HPD Building ID; follow-up pages remain scoped to the exact verified numeric Building ID.
- DOB complaints and three separate DOB enforcement datasets use source-side 25-row pages, stable newest-first order, and separate counts. Civil penalties, DOB NOW safety violations, and OATH/ECB summonses remain distinct.
- Later pages load only after visitor action through `POST /api/search/history-page`. All-time counts are separate from visible pages. Unknown/unavailable counts are not inferred from loaded rows.
- Existing source-side offset pagination has a 50,000-row per-source/building safety ceiling. It is not a permanent archive or proof that older agency records do not exist.
- Five-year history is a display filter, not a deletion/retention policy. Older open, unresolved, unknown-status, and undated records remain visible.
- ECB/OATH summonses remain associated with the searched subject building only through HPD-verified BINs; respondent addresses are never used as subject-building matches.

## 0.15.0 NYC DOB permit and Certificate of Occupancy records

The following code is present in the inspectable raw `main` snapshot; live deployment and the full repository test/build state remain unverified.

- `src/lib/jurisdictions/nyc/dob-property-records.mjs` reads four separate public DOB feeds: DOB NOW approved permits (`rbx6-tga4`), legacy BIS permit issuance (`ipu4-2q9a`), legacy BIS Certificates of Occupancy (`bs8b-p36w`), and current DOB NOW Certificates of Occupancy (`pkdm-hqz6`).
- Each feed initially requests up to 25 newest rows and an independent `count(*)`. Do not sum the four source counts as unique events; DOB NOW/BIS records can overlap or represent different permit/C/O lifecycles.
- Current DOB NOW C/O matching is verified-BIN-only. Its `house_no`, `street_name`, and `zip_code` fields describe filer/owner address information and must never be selected, filtered, or used to match a property.
- A current DOB NOW C/O BIN may be seeded only from the HPD matched-building index or from a row that independently exact-matched the searched borough + house number + street in this connector's own address-bearing permit/legacy-C/O sources. DOB complaint, violation, civil-penalty, and OATH/ECB respondent rows never establish subject-property BIN identity.
- Permit/C/O histories are rendered even when HPD returns no matching building, provided the shared NYC address parser confirms the borough-qualified subject address.
- Permit and C/O cards remain separate from complaint/enforcement cards. The approved-permits dataset excludes Electrical, Elevator, and Limited Alteration Application permit datasets. These four feeds are not a comprehensive inspection-history source.

## Release state and next engineering step

1. **Reconcile 0.15.0 before calling it deployed.** The raw `main` package/release markers and connector files show 0.15.0 code, while `LAST_DELIVERY.json` still says the delivery was not pushed and deployment is pending. Verify the importer run, resulting `main` commit, and Vercel deployment through the GitHub/Vercel interfaces. Do not re-upload 0.15.0 merely because its manifest is stale.
2. **Run the complete repository checks after the imported baseline is confirmed:** `npm test`, `npm run typecheck`, and `npm run build`. The 0.15.0 delivery record reports focused tests in a partial workspace; it explicitly says the full project typecheck and Next.js build were not run there.
3. **Next product-code task: source-side next-page retrieval for all four DOB permit/C/O feeds.** The current connector fetches 25 newest rows per dataset plus independent counts. The existing history-page endpoint only allows HPD and DOB complaint/enforcement sources, and the permit/C/O `HistoryPager` instances are not wired to a pagination source. Follow `docs/architecture/NYC_DOB_PROPERTY_PAGINATION.md` before changing code.
4. Keep the 25-row page size, stable dataset-specific ordering/tie-breakers, per-dataset counts, clear source failures, and the 50,000-offset safety ceiling unless a tested cursor/keyset strategy supersedes it. A partial failure must not become a zero count.
5. Only after pagination is integrated and verified should the inspection-source audit in `docs/architecture/NYC_DOB_INSPECTION_SOURCE_AUDIT.md` be used to plan a bounded elevator/boiler inspection-data expansion. These feeds are not a comprehensive building-inspection history.

## Property type, privacy, and interpretation invariants

- A property class/land-use code describes an assessor/planning classification of a parcel/tax lot. It does not establish current use, occupancy, rental status, tenant identity, business operator, unit-level use, condition, violation history, or safety.
- NYC PLUTO generally has one row per tax lot, with condominium-specific dataset behavior. One tax lot can aggregate multiple buildings or uses. Never attribute tax-lot unit/building facts to a specific apartment, storefront, business, or floor.
- Require borough or ZIP for NYC PLUTO. Never present same-address matches from multiple boroughs as one property.
- HPD applies only within HPD's housing jurisdiction. A missing HPD profile does not mean a house or commercial premises has no DOB or other condition history.
- Business-premises coverage means property-use classification where published—not business name or operator lookup.
- Keep all owner-name, owner-mailing, tenant, and legal-entity research deferred. NYC PLUTO queries do not request owner fields. NJGIN queries do not request owner fields and must preserve Daniel's Law redactions.
- Keep complaints/reports separate from agency-issued violations, permits, certificates, inspections, and assessments. Preserve agency wording, dates, IDs, statuses, URLs, and source status.
- Never invent records, dates, statuses, codes, coverage, zero-history, or safe/unsafe conclusions. Unknown, missing, capped, stale, ambiguous, and unavailable results must remain explicit.

## Existing New Jersey source boundaries

- `PROP_LOC` is the NJ parcel situs-address field; `MUN_NAME` is the municipality. Never query or display owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names.
- DCA construction-permit rows have no property street address. Join only by NJGIN four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA `comu` is not a parcel join key.
- `GIS_PIN` is preferred for parcel identity. `PIN_NODUP` may contain `XXXNLL` and must not be presented as a unique parcel ID.
- DCA records are tax-lot context, not unit-specific work. The monthly feed is raw/unaudited, covers most but not all municipalities, has a review lag, and purges rows after 60 months.
- NJ DCA Bureau of Housing Inspection and municipal property-file/OPRA paths remain manual sources. Do not scrape these portals or claim automated coverage.

## Verification checklist

- Confirm the 0.15.0 importer commit and Vercel deployment; a visible release marker is not deployment proof.
- Require the complete `npm test`, `npm run typecheck`, and `npm run build` checks to pass before calling the app release deployed.
- Test representative NYC one/two-family houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial premises in all five boroughs. Confirm permits/C/Os can appear independently of HPD condition coverage.
- Test an address that resolves through an HPD BIN, an address with no HPD match but explicit borough/ZIP, a valid address with no matching permit rows, and an ambiguous address without borough/ZIP or verified BIN.
- Confirm the four DOB source counts remain separate; no all-source permit/C/O total is presented as unique. A count failure is unknown, and an outage does not suppress other sources.
- Confirm current DOB NOW C/O queries use only verified seven-digit BINs. A seed BIN may come only from an HPD matched-building record or this connector's own exact borough/house/street matches in DOB NOW permits, BIS permits, or legacy BIS C/Os. Never use DOB complaint/enforcement/OATH respondent rows as BIN identity evidence. Never select/filter `house_no`, `street_name`, or `zip_code` from `pkdm-hqz6`.
- Confirm no owner, applicant, tenant, or business-operator fields are requested or displayed. Confirm DOB NOW permit exclusions (Electrical, Elevator, LAA) are disclosed.
- Confirm permits are not presented as proof of completed/inspected work and Certificates of Occupancy are not presented as current safety certifications.
- Verify caching, rate-limit retry-once behavior, timeout handling, source freshness, and source-status disclosure in Vercel.
- For DOB permit/C/O pagination, apply the full checklist in `docs/architecture/NYC_DOB_PROPERTY_PAGINATION.md` before marking the roadmap item complete.

## Repository and owner workflow

- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapper folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.
