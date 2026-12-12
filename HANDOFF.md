# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Inspected raw-main application marker:** `0.15.2-nj-municipal-registry-jersey-city-pilot` (`package.json` version `0.15.2`; `src/lib/release.ts` matches).
**Prepared incremental release:** `0.15.3-nj-municipal-registry-hoboken-newark`
**Base commit SHA:** Not independently resolved in this workspace; informational only, never an import gate.

## Release continuity

The inspected raw `main` source files show version/marker 0.15.2, but the previous `docs/operations/LAST_DELIVERY.json` still says `prepared_not_imported_or_deployed`. The exact latest commit SHA, importer event, and production deployment were not independently verified here. Treat 0.15.2 as the available raw-main source snapshot, not as proof of production deployment. This 0.15.3 package is itself prepared and not yet imported or deployed.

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
- **New Jersey manual access:** DCA Bureau of Housing Inspection, Fire Safety, and Elevator Safety portals; a visitor-editable municipal OPRA draft; and an exact-NJGIN-municipality registry for **Hoboken, Jersey City, and Newark**. All municipality entries are manual only; none is a municipal automated connector or statewide directory.
- **Hoboken:** SDL supports resident concerns/municipal requests, account-based request tracking, permit-status checks, and property information. Its official pages do not document a public historic complaint archive. City OPRA is a separate manual records-request route.
- **Jersey City:** Code Compliance office scope, SeeClickFix public request map, and public permit/licence search are manual references. SeeClickFix API automation remains blocked pending licence/terms review and provider confirmation.
- **Newark:** Code Enforcement department contact and City Clerk OPRA form are manual references, not property-level history queries.
- **NJDEP environmental records:** The statewide DataMiner / Compliance and Enforcement reports portal is documented in `docs/architecture/NJDEP_ENVIRONMENTAL_SOURCE_ACCESS.md`. It covers NJDEP-regulated environmental sites and reports, not universal housing or municipal code history. It is not queried or counted by Ownr.

## Address and matching invariants

- NJ municipality links are selected only from the municipality field of an NJGIN-matched parcel after conservative exact name/alias normalization. Never infer a municipality from ZIP, geocoder prose, similar street name, or a user-entered fragment.
- NJGIN queries use property situs `PROP_LOC` and municipality fields. Never query or expose owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names. Preserve Daniel's Law redactions.
- DCA construction-permit join: exact four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA `comu` is not the parcel join key. Prefer `GIS_PIN`; `PIN_NODUP` can contain `XXXNLL` and is not always unique.
- Parcel/permit matches are tax-lot/building context, not unit-level proof. Qualifiers and source limitations must remain visible.
- The 0.15.1 address-area behavior remains: clearing the address resets the selector to automatic area detection; replacement typing stays automatic; partial edits to a nonempty address preserve a deliberate manual area choice.

## Automation and source policy

- A source appearing in a registry/catalog does not mean Ownr has queried or integrated it.
- Do not scrape authenticated portals, reverse-engineer undocumented endpoints, or bypass terms/rate limits. Automated municipal or NJDEP connectors require a documented public machine-readable interface or written agency/provider authorization.
- SeeClickFix's published CC BY-NC-SA 3.0 US terms and provider-contact requirement remain an automation gate. Ownr does not query its API.
- OPRA drafts are editable and visitor-submitted. Ownr never transmits a request or guarantees record availability.
- Keep NJDEP environmental incidents/inspections/violations/enforcement distinct from municipal housing/building complaints and code enforcement. Verify a facility's published address and PI/site ID before any future property association; proximity alone is insufficient.

## Prepared 0.15.3 scope

- Expand the manual municipality registry from Jersey City to Hoboken and Newark using official City SDL, Code Enforcement, City Clerk, and OPRA links.
- Preserve exact NJGIN municipality matching and existing Jersey City source/licence controls.
- Document NJDEP's statewide environmental report portal as a separate manual research source; do not mislabel it as municipal housing-code history or automate it.
- Add focused tests for alias matching, non-fuzzy matching, manual-only states, Hoboken/ Newark records routes, and retained SeeClickFix restrictions.
- No source connector, database schema, workflow, credential, or automated source-count changes.

## Verification and next task

- Focused 0.15.3 registry tests and JSON/module checks are recorded in `docs/operations/LAST_DELIVERY.json`.
- Full `npm test`, `npm run typecheck`, and `npm run build` were not run in the complete repository because a full checkout/dependency environment was unavailable.
- Current commit SHA, importer success, and Vercel deployment are not independently verified. Do not claim deployment.
- **Next priority:** identify a documented, authorized machine-readable NJDEP environmental compliance source and separately inventory municipal platforms by public API/open-data access. Do not scrape SeeClickFix, SDL, GovPilot, or other municipal portals.

## Owner workflow

The owner works from a phone using GitHub's web UI. Deliver a delta-only ZIP with complete changed files at exact repository-relative paths, including this root `HANDOFF.md`; no wrapper folder, workflow files, `.git`, `node_modules`, `.next`, nested ZIPs, or `uploads/` contents. The owner uploads the ZIP to `uploads/` without extracting it. Do not require local Git, terminal use by the owner, a repository ZIP, or a GitHub extension. GitHub Actions performs import; Vercel deploys from `main` and must be verified separately.
