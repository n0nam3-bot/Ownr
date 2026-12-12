# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Verified raw-main base marker:** `0.15.0-nyc-dob-permit-co-history` (`package.json` version `0.15.0`; `src/lib/release.ts` carries the same marker in the available raw-main snapshot).
**Prepared combined release:** `0.15.1-nj-official-condition-access-address-area-reset`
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
- **New Jersey:** NJGIN parcel lookup and NJ DCA construction-permit/certificate history are the automated sources. Release 0.15.1 adds manual DCA Housing Inspection, Fire Safety, and Elevator Safety portal links plus a property-aware municipal OPRA request draft. These are not automated connectors; complaints, municipal violations, and individual inspection reports are not automatically searched statewide. Do not represent permits as condition history.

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
- Continue NJ automation through a municipality/source registry and connectors for documented public APIs/open datasets or agency-authorized feeds only. Keep each municipality's records system and matching logic separate.

## Prepared 0.15.1 scope and verification
1. Upload only the **combined 0.15.1 NJ official condition-record access + address-area reset delta ZIP** to `uploads/` using GitHub's web UI. Do not upload the previous standalone 0.15.1 area-reset ZIP as well; this combined ZIP includes that change and adds the NJ manual-access/OPRA feature. Upload the ZIP without extracting it.
2. Confirm importer success and the new commit on `main`; Vercel Git integration handles deployment.
3. Require the complete `npm test`, `npm run typecheck`, and `npm run build` to pass before considering the release deployed.
4. On a searched NJ property, verify the manual BHI, Fire Safety, Elevator Safety, municipal-file, GRC, and adoptable OPRA form links open the correct official destinations.
5. Verify the OPRA draft uses the searched address and exact returned municipality/county/block/lot/qualifier/parcel ID; test multiple parcels and no-parcel-match fallback. Manually confirm the parcel before submission. Verify the text is editable and does not submit automatically.
6. Confirm DCA/municipal manual sources are not shown as searched rows, source counts, complaint totals, or verified inspection/violation results.
7. Verify the address-area reset in NYC, Yonkers, and NJ: clear a manually scoped address, confirm immediate automatic mode, type a replacement, and confirm jurisdiction inference; ensure partial edits preserve a manual area.
8. Do not claim production deployment or visual QA until importer, Vercel checks, and the deployed search flow are verified.

## Outstanding verification inherited from 0.15.0 and release-state reconciliation
- The available raw `main` package and release marker show 0.15.0, while the 0.15.0 delivery manifest still records its earlier import/deployment as pending. The exact latest commit SHA and `git log -1` could not be verified in this workspace. The prepared 0.15.1 combined delta is not yet imported or deployed. Resolve history from GitHub Actions and Vercel; do not infer a successful deployment from a version marker.
- Run the complete repository regression suite, typecheck, and production build after import. Focused tests in this delivery do not replace the full suite.
- Verify representative NYC houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial addresses in all five boroughs against the four DOB permit/C/O datasets.
- Confirm current DOB NOW C/O queries use verified seven-digit BINs only, never filer-address fields, and never BINs seeded from DOB complaint/enforcement/OATH respondent rows.
- Continue the source-side DOB permit/C/O pagination and comprehensive standalone DOB inspection-history roadmap work separately.

## Repository and owner workflow
- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapper folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP. A base SHA is informational and never an import gate.
