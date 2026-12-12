# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Inspected raw-main application marker:** `0.15.1-nj-official-condition-access-address-area-reset` (`package.json` version `0.15.1`; `src/lib/release.ts` carries the same marker in the available raw-main snapshot).
**Prepared incremental release:** `0.15.2-nj-municipal-registry-jersey-city-pilot`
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
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history are the automated sources. Release 0.15.1 adds manual DCA Housing Inspection, Fire Safety, and Elevator Safety portal links plus a property-aware municipal OPRA request draft. Prepared release 0.15.2 adds the first municipality source-registry/UI pilot for Jersey City. The Jersey City Code Compliance page, SeeClickFix public requests, and historical/active permit search remain manual access routes; no municipal complaint, inspection, or violation data is automatically queried. This is not statewide coverage. Do not represent permits or resident reports as verified condition history.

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

## New Jersey source boundaries and 0.15.1 condition-record access
- `PROP_LOC` is the NJ parcel situs-address field; `MUN_NAME` is the municipality. Never query or display owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names.
- DCA construction-permit rows have no property street address. Join only by NJGIN four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA `comu` is not a parcel join key.
- `GIS_PIN` is preferred for parcel identity. `PIN_NODUP` may contain `XXXNLL` and must not be presented as a unique parcel ID.
- DCA records are tax-lot context, not unit-specific work. The monthly feed is raw/unaudited, covers most but not all municipalities, has a review lag, and purges rows after 60 months.
- DCA Bureau of Housing Inspection remains a manual portal path for hotels and multiple dwellings generally containing three or more dwelling units, subject to statutory exclusions and local cooperative arrangements.
- DCA Fire Safety is a manual service-portal path for State Bureau of Fire Code Enforcement matters on file with that program. It is not a complete record of every local fire official's inspections or municipal fire-code enforcement.
- DCA Elevator Safety registers elevator devices statewide and offers a manual portal search by county and municipality. Inspection jurisdiction may belong to the State, a local subcode official, or a third-party agency; the portal is not a complete building inspection history.
- N.J.A.C. 5:23-4.5(a) requires municipal construction-enforcing agencies to keep central property files by block and lot for properties with a permit issued/requested or an enforcing-agency action. Those files include relevant inspection reports and correspondence for permit/C/O applications; this rule does not establish that all complaints or all department records appear there.
- `src/lib/jurisdictions/new-jersey/opra-request.mjs` builds an editable OPRA request draft using the searched address and matched NJGIN municipal/county/block/lot/qualifier/parcel data where available. It does not submit a request. Visitors must verify the correct parcel and deliver the request to the appropriate records custodian.
- DCA BHI, Fire Safety, Elevator Safety, and municipal files are `catalogued` manual sources only. They do not contribute to Ownr's automated source status/count display. Do not scrape portals or reverse-engineer undocumented endpoints.
- The 0.15.2 municipal registry is an address-aware *manual access* index, not an automated municipal connector. Future automatic feeds require documented public API/open-data terms or written agency/provider authorization. Keep municipal schemas, matching keys, jurisdiction and retention semantics separate.
- Jersey City SeeClickFix API reuse is blocked pending licence/terms review and provider confirmation. SeeClickFix documents a CC BY-NC-SA 3.0 US data licence and says reuse beyond occasional queries requires contacting the provider. Do not query or bulk ingest it from Ownr until the intended use and scale are cleared.

## Prepared 0.15.2 scope and verification
- Eight focused regression tests pass for exact NJGIN municipality matching, alias handling, no-parcel behavior, source access states, SeeClickFix API gating, result-page wiring, and CSS-module class coverage. The New Jersey results CSS module now defines all classes referenced by the page, including the new source panel. These tests do not replace the full repository suite or live municipality verification.
1. Upload only the **0.15.2 Jersey City municipal source-registry pilot delta ZIP** to `uploads/` using GitHub's web UI. Upload the ZIP without extracting it; do not re-upload the 0.15.1 package.
2. Confirm importer success and the new commit on `main`; Vercel Git integration handles deployment.
3. Require the complete `npm test`, `npm run typecheck`, and `npm run build` to pass before considering the release deployed.
4. Test a Jersey City address whose NJGIN parcel match returns municipality `Jersey City`; confirm the Jersey City source panel appears. Test a nearby non-Jersey-City municipality and a no-parcel-match result; the panel must not appear.
5. Verify the Code Compliance page, SeeClickFix public request map, and public permit/licensing search links. Confirm that all are presented as manual sources, not automated source rows/counts.
6. Confirm resident reports are described as reports/service requests, not verified violations or inspection findings. Confirm SeeClickFix API remains unqueried and gated pending licence/terms review and provider confirmation.
7. Verify the general OPRA draft remains editable and is not submitted automatically. Ensure existing NJGIN exact municipality and DCA exact MOD-IV/block/lot join rules are unchanged.
8. Do not claim production deployment or visual QA until importer, Vercel checks, and the deployed search flow are verified.

## Outstanding verification and release-state reconciliation
- The available raw `main` files show `package.json` and `src/lib/release.ts` at 0.15.1, but `LAST_DELIVERY.json` still labels the prior 0.15.1 delivery `prepared_not_imported_or_deployed`. The code files are visible on raw `main`; the exact latest commit SHA/`git log -1` and production deployment could not be independently confirmed in this workspace. Reconcile importer history and Vercel before claiming deployment.
- Run the complete repository regression suite, typecheck, and production build after import. Focused tests in this delivery do not replace the full suite.
- Obtain written confirmation from SeeClickFix or counsel on whether Ownr's intended use is permitted by the published data licence and what request volume is allowed before building a public-request connector.
- Expand the municipality registry only after each town's official department, portal, API/data terms, record categories, and matching semantics have been verified; do not claim the pilot covers New Jersey statewide.
- Verify representative NYC houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial addresses in all five boroughs against the four DOB permit/C/O datasets.
- Confirm current DOB NOW C/O queries use verified seven-digit BINs only, never filer-address fields, and never BINs seeded from DOB complaint/enforcement/OATH respondent rows.
- Continue the source-side DOB permit/C/O pagination and comprehensive standalone DOB inspection-history roadmap work separately.

## Repository and owner workflow
- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapper folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.
