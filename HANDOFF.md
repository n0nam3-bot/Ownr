# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Inspected raw-main application marker:** `0.15.3-nj-municipal-registry-hoboken-newark` (`package.json` version `0.15.3`; `src/lib/release.ts` matches in the raw-main snapshot inspected). The raw-main `HANDOFF.md` and delivery history contained stale 0.15.2 references; this package corrects the continuity record.
**Prepared incremental release:** `0.15.4-nj-municipal-registry-expansion-bayonne-east-orange-fort-lee`
**Base commit SHA:** Not independently resolved in this workspace; informational only, never an import gate.

## Release continuity

The inspected raw `main` package version and application marker are both 0.15.3. The previous 0.15.4 archive was prepared but is not present in raw-main; its importer result and production deployment were not independently verified. This replacement 0.15.4 archive is cumulative from raw-main 0.15.3: it retains the prior 0.15.4 Hillsborough/Jersey City open-data documentation and adds three verified manual municipality entries (Bayonne, East Orange, and Fort Lee). Upload this replacement archive only. Treat it as prepared, not imported or deployed, until the GitHub importer and Vercel deployment are checked.

## Product and operating rules

- Free, accountless property-address research. Core searches and public-record results remain available without a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel classifications and construction permits are supporting context, not substitutes for condition history.
- Support houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial premises where official sources support classification. Do not add business-directory, current tenant, legal-entity, owner, or beneficial-owner research to the renter search path.
- Preserve source agency, record role, original text, record ID, dates, status, access method, and known limitations.
- Complaints/resident reports are not verified violations. Permits/certificates are not inspection results. Open enforcement status does not prove that a physical condition remains today.
- Missing, capped, stale, redacted, ambiguous, inaccessible, or unavailable records are unknown—not zero and not proof that a property is safe. Never create a safe/unsafe or landlord score.

## Current jurisdiction state

- **NYC:** Read-only HPD housing-condition and DOB complaint/enforcement searches with separate sources, status/count semantics, and source-side pagination. HPD does not cover every NYC building. DOB complaints/enforcement and DOB NOW/BIS permit/C/O histories remain distinct. Current DOB NOW C/O matching is verified-BIN-only; filer/respondent addresses never establish the subject property.
- **Yonkers:** Read-only Westchester County GIS parcel lookup and official City/assessment links. City complaints and violations remain portal-linked; do not scrape or reverse-engineer CitySquared.
- **New Jersey automated sources:** NJGIN situs-address/municipality parcel lookup and NJ DCA monthly construction-permit/certificate data. DCA rows join only by exact Treasury/MOD-IV municipality code plus exact block and lot. The DCA feed is raw/unaudited, covers most but not all towns, may lag, and purges after 60 months. Permits are not complaints, inspections, or violation history. Live production verification remains pending.
- **New Jersey manual access:** DCA Bureau of Housing Inspection, Fire Safety, and Elevator Safety portals; a visitor-editable municipal OPRA draft; and an exact-NJGIN-municipality registry for **Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, and Fort Lee**. All municipality entries are manual only; none is a municipal automated connector or statewide directory.
- **Jersey City Open Data:** Ownr surfaces the official ODC-BY-licensed zoning driveway/carport approval dataset as a manual source with a documented public API link. It is a narrow dataset, not a comprehensive permit, complaint, inspection, violation, or enforcement feed. No Ownr query or source count is added.
- **Hillsborough:** Official Open Data index, Building Department permit/inspection/code-notice information, and OPRA route are manual links. The Township says building activity is recorded/tabulated and reported monthly to DCA, but no public address-level history API has been verified.
- **Hoboken:** SDL supports resident concerns/municipal requests, account-based request tracking, permit-status checks, and property information. Its official pages do not document a public historic complaint archive. City OPRA is a separate manual records-request route.
- **Newark:** Code Enforcement department contact and City Clerk OPRA form are manual references, not property-level history queries.
- **Bayonne:** The City enacted an ordinance establishing a Division of Code Enforcement in August 2026; an official notice describes complaint investigation, property inspections, warnings/summonses, and follow-up work. The Building Department performs UCC inspections and the City Clerk publishes an OPRA form. All are manual references; no public address-level historic case search was verified.
- **East Orange:** Housing & Inspections describes post-inspection violation notices and summonses for uncorrected violations; Code Enforcement covers residential, commercial, vacant, and abandoned property-maintenance concerns. City Clerk OPRA contact and request form are manual. No public address-level history API was verified.
- **Fort Lee:** Building Department publishes permit/inspection contacts and inspector roles; Borough forms include rental Certificate of Compliance and OPRA request forms. These are manual access paths, not historical address searches.
- **NJDEP environmental records:** The statewide DataMiner / Compliance and Enforcement reports portal is manual research for NJDEP-regulated environmental sites, not universal housing or municipal code history. It is not queried or counted by Ownr.

## Address and matching invariants

- NJ municipality links are selected only from the municipality field of an NJGIN-matched parcel after conservative exact name/alias normalization. Never infer a municipality from ZIP, geocoder prose, similar street name, or a user-entered fragment.
- NJGIN queries use property situs `PROP_LOC` and municipality fields. Never query or expose owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names. Preserve Daniel's Law redactions.
- DCA construction-permit join: exact four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA `comu` is not the parcel join key. Prefer `GIS_PIN`; `PIN_NODUP` can contain `XXXNLL` and is not always unique.
- Parcel/permit matches are tax-lot/building context, not unit-level proof. Qualifiers and source limitations must remain visible.
- The 0.15.1 address-area behavior remains: clearing the address resets the selector to automatic area detection; replacement typing stays automatic; partial edits to a nonempty address preserve a deliberate manual area choice.

## Automation and source policy

- A source appearing in a registry/catalog does not mean Ownr has queried or integrated it.
- Do not scrape authenticated portals, reverse-engineer undocumented endpoints, or bypass terms/rate limits. Automated municipal or NJDEP connectors require a documented public machine-readable interface or written agency/provider authorization, plus validated schema, data use, and exact property matching.
- SeeClickFix's published CC BY-NC-SA 3.0 US terms and provider-contact requirement remain an automation gate. Ownr does not query its API.
- The Jersey City Opendatasoft Explore API is documented and its driveway/carport dataset is labelled ODC-BY, but Ownr has not validated live API responses, exact NJGIN block/lot matches, freshness, or rate limits. It remains manual-only until these checks pass. Preserve attribution if reused.
- EPA ECHO offers developer web services but its About the Data page warns against large-scale or robotic queries and reserves the right to disable programmed users. Do not automate a per-visitor ECHO lookup; consider only officially supported bulk-data or explicitly approved use paths.
- OPRA drafts are editable and visitor-submitted. Ownr never transmits a request or guarantees record availability. Any form question about commercial purpose must be answered accurately by the visitor.
- Keep NJDEP/EPA environmental records distinct from municipal housing/building complaints and code enforcement. Verify a facility's published address and stable facility/PI/site ID before any future property association; proximity alone is insufficient.

## Prepared 0.15.4 scope

- Preserve the prior prepared 0.15.4 additions: Hillsborough Township as a manual municipality; Jersey City Open Data driveway/carport approvals as a narrow ODC-BY manual source; NJDEP environmental source documentation; and the SeeClickFix/EPA ECHO automation gates.
- Add Bayonne, East Orange, and Fort Lee as exact-NJGIN-matched manual municipalities using current official Building/Code Enforcement/Inspection and City/Borough OPRA sources.
- Document source categories and explicit gaps: none of these new municipality entries is a public historical address-level complaint, inspection, violation, or enforcement API.
- Preserve exact NJGIN municipality matching, all existing parcel/data restrictions, and `pilot_not_statewide`; no automated source connector, database schema, workflow, or credential change is made.
- Correct stale release continuity references: raw-main package version and release marker are 0.15.3; this replacement 0.15.4 cumulative archive is prepared and not imported/deployed.

## Verification and next task

- Focused municipal registry tests, JSON parse, whitespace, and ZIP integrity are recorded in `docs/operations/LAST_DELIVERY.json`.
- Full `npm test`, `npm run typecheck`, and `npm run build` were not run in a complete repository checkout/dependency environment.
- Current commit SHA, importer success, and Vercel deployment are not independently verified. Do not claim deployment.
- **Next priority:** identify a municipality with a documented, licence-compatible, public address-level complaints/inspection/violation feed; do not keep adding manual portals as a substitute for an actual connector. In parallel, validate Jersey City Opendatasoft only from the production server environment with exact NJGIN block/lot matching, freshness, rate limits, and attribution before considering its narrow zoning-approval connector. Do not scrape SeeClickFix, SDL, GovPilot, OPRA portals, NJDEP DataMiner, or EPA ECHO robotic endpoints.

## Owner workflow

The owner works from a phone using GitHub's web UI. Deliver a delta-only ZIP with complete changed files at exact repository-relative paths, including this root `HANDOFF.md`; no wrapper folder, workflow files, `.git`, `node_modules`, `.next`, nested ZIPs, or `uploads/` contents. The owner uploads the ZIP to `uploads/` without extracting it. Do not require local Git, terminal use by the owner, a repository ZIP, or a GitHub extension. GitHub Actions performs import; Vercel Git integration handles deployment and must be verified separately.
