# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Current main release marker:** `0.15.0-nyc-dob-permit-co-history` (`package.json` version `0.15.0`; `src/lib/release.ts` carries the same marker in the raw `main` snapshot).
**Prepared release:** `0.15.1-address-area-auto-reset`
**Base commit:** Not independently resolved in this workspace. A full SHA is informational, never an import gate.

## Product and operating rules
- Free, accountless property-address research. Core searches and public-record results remain available without a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel classifications and construction permits are supporting context, not substitutes for condition history.
- The product supports houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial premises where official assessment sources support classification. It does not add business-directory, current tenant, legal-entity, owner, or beneficial-owner research.
- Never infer that a property is safe from missing, capped, stale, redacted, inaccessible, or unavailable public records.

## Current jurisdiction state
- **NYC:** Read-only HPD housing-condition and DOB complaint/enforcement searches, using source-side pagination and separate aggregate counts. HPD coverage is not a directory of all NYC buildings. DOB address-based sources are queried separately and may provide relevant records for houses and commercial premises. 0.14.0 adds NYC DCP PLUTO tax-lot land-use/building context.
- **NYC property history:** 0.15.0 adds separate DOB NOW/BIS construction-permit and Certificate of Occupancy histories for matched NYC houses, multifamily, mixed-use, and commercial premises.
- **Yonkers:** Read-only Westchester County GIS parcel lookup plus official City/assessment links. Existing `PROPERTYCLASS` values are translated through verified NYS assessment codes for houses, apartments, mixed-use and common commercial uses. City complaints and violations are not integrated inline. Do not scrape or reverse-engineer CitySquared.
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history. Existing MOD-IV property classes are translated for residential, apartment, commercial, and industrial premises. Complaints, municipal code violations, and individual inspection reports are not connected statewide. Do not represent permits as condition history.

## Address discovery and area selection
- NYC and Yonkers suggestions use Photon/OpenStreetMap. New Jersey uses the official NJGIN geocoder first, with Photon as a secondary provider.
- The area selector filters address suggestions. Automatic mode infers the jurisdiction from a complete address where possible; NJ auto-routing requires a current street-and-locality match from the official NJ suggestion provider.
- **0.15.1 behavior:** When a visitor clears the address field, the area selector immediately changes to `Automatic area detection`. The next address is therefore inferred automatically. A visitor who only edits part of a still-populated address keeps their manually selected area. Editing an autocomplete-selected address retains the existing return-to-automatic behavior.
- Keep address suggestions debounced, cancellable, keyboard-accessible, and best-effort. Manual address entry must continue to work if geocoding is unavailable.

## Retained NYC condition-history behavior
- HPD violations and complaint-problem searches initially request the 25 newest rows per matched HPD Building ID; follow-up pages remain scoped to the exact verified numeric Building ID.
- DOB complaints and three separate DOB enforcement datasets use source-side 25-row pages, stable newest-first order, and separate counts. Civil penalties, DOB NOW safety violations, and OATH/ECB summonses remain distinct.
- Later pages load only after visitor action through `POST /api/search/history-page`. All-time counts are separate from visible pages. Unknown/unavailable counts are not inferred from loaded rows.
- Source-side offset pagination has a 50,000-row per-source/building safety ceiling. It is not a permanent archive or proof that older agency records do not exist.
- Five-year history is a display filter, not a deletion/retention policy. Older open, unresolved, unknown-status, and undated records remain visible.
- ECB/OATH summonses remain associated with the searched subject building only through HPD-verified BINs; respondent addresses are never used as subject-building matches.
- 0.15.0 adds `src/lib/jurisdictions/nyc/dob-property-records.mjs` for four separate public DOB feeds: DOB NOW approved permits (`rbx6-tga4`), legacy BIS permit issuance (`ipu4-2q9a`), legacy BIS Certificates of Occupancy (`bs8b-p36w`), and current DOB NOW Certificates of Occupancy (`pkdm-hqz6`).
- Each feed independently requests up to 25 newest rows and an independent `count(*)`. No cross-source totals are summed because DOB NOW/BIS records can overlap or represent different permit/C/O lifecycles. Current DOB NOW C/O matching is verified-BIN-only; its house/street/ZIP fields are the filer/owner address and must never be used to match a property.
- A current DOB NOW C/O BIN can be seeded only from the HPD matched-building index or from a row that independently exact-matched the searched borough + house number + street in one of the connector's own address-bearing permit/legacy-C/O sources. DOB complaint, violation, civil-penalty, and OATH/ECB respondent rows never establish the subject property BIN.
- Construction permit and C/O histories are rendered even when HPD returns no matching building, as long as the shared NYC address parser confirms the borough-qualified subject address. They remain separate from complaint/enforcement results and have independent source status.
- Permit/C/O cards are distinct from complaint and violation cards. The approved-permits dataset excludes Electrical, Elevator, and Limited Alteration Application datasets. The four feeds do not constitute a comprehensive standalone inspection-history source.

## Property type, privacy, and interpretation invariants
- A property class/land-use code describes an assessor/planning classification of a parcel/tax lot. It does not establish current use, occupancy, rental status, tenant identity, business operator, unit-level use, condition, violation history, or safety.
- NYC PLUTO generally has one row per tax lot, with condominium-specific dataset behavior. One tax lot can aggregate multiple structures or uses. Never attribute tax-lot unit/building facts to a specific apartment, storefront, business, or floor.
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

## Verification required for 0.15.1
1. Upload only the **0.15.1 address-area reset delta ZIP** to `uploads/` using GitHub's web UI. Do not re-upload 0.15.0 or earlier releases. Upload the ZIP without extracting it.
2. Confirm importer success and the new commit on `main`; Vercel Git integration handles deployment.
3. Require `npm run typecheck`, `npm test`, and `npm run build` to pass before considering the release deployed.
4. Test manual NYC, Yonkers, and New Jersey area selections, clear the prior address, and verify that the selector immediately shows `Automatic area detection` before typing the replacement address.
5. Verify that typing after clearing keeps automatic mode and still infers NYC, Yonkers, and NJ correctly; test a complete NJ address without a state abbreviation.
6. Verify that editing a still-populated address preserves a manually selected area, while editing an autocomplete-selected address retains the current automatic fallback.
7. Verify the address clear control, keyboard deletion, manual typing, autocomplete selection, suggestion filtering, and narrow mobile layout.
8. Do not claim production deployment or visual QA until importer, Vercel checks, and the deployed search flow are verified.

## Outstanding verification inherited from 0.15.0
- The raw `main` package and release marker show 0.15.0, but the existing delivery manifest still records its earlier import/deployment as pending. Resolve that historical delivery status from GitHub Actions and Vercel; do not infer a successful deployment from the marker alone.
- Run the complete repository regression suite, typecheck, and production build after import.
- Verify representative NYC houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial addresses in all five boroughs against the four DOB permit/C/O datasets.
- Confirm current DOB NOW C/O queries use verified seven-digit BINs only, never filer-address fields, and never BINs seeded from DOB complaint/enforcement/OATH respondent rows.
- Continue the source-side DOB permit/C/O pagination and comprehensive standalone DOB inspection-history roadmap work separately.

## Repository and owner workflow
- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapper folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.
