# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Inspected raw-main application state:** `package.json` reports `0.15.4`; `src/lib/release.ts` reports `0.15.4-nj-municipal-registry-expansion-bayonne-east-orange-fort-lee`. The registry contains seven NJ municipalities.
**Prepared incremental release:** `0.15.5-newark-public-health-and-landlord-sources`
**Base commit SHA:** Not resolved in this workspace. Do not infer importer success or deployment from raw file markers.

## Release continuity

- The current raw `main` source snapshot has matching 0.15.4 package and application markers, and its NJ municipal registry contains seven municipalities. The checked-in `HANDOFF.md`, `PROJECT_BIBLE.md`, `README.md`, and `LAST_DELIVERY.json` still describe a prepared 0.15.4 based on 0.15.3; those continuity records are stale and are corrected in this 0.15.5 delta.
- The current commit SHA and `git log -1` were not independently retrieved. Git clone/API access was unavailable in this workspace.
- GitHub importer completion and Vercel production deployment are not independently verified. Treat this 0.15.5 package as prepared, not imported or deployed, until the owner checks Actions and production separately.
- 0.15.5 adds the official Newark Non-Compliant Landlord List and public Retail Food Establishment Health Inspection Lookup as separate manual public sources, then reconciles release documentation. The food inspection search is address/name searchable at the City portal but is not an Ownr API integration. No automated municipal connector or database/workflow change is made.

## Product and operating rules

- Ownr is free and accountless. Core searches and public-record results must not require a login, subscription, paid report, or paywall.
- Complaints, violations, inspections, and enforcement are the primary product goal. Parcel classifications and construction permits are supporting context, not substitutes for condition history.
- Support houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial premises where official sources support classification. Do not add business-directory, current tenant, legal-entity, owner, or beneficial-owner research to the renter search path.
- Preserve source agency, record role, original text, record ID, dates, status, access method, and known limitations.
- Complaints/resident reports are not verified violations. Permits/certificates are not inspection results. Open enforcement status does not prove that a physical condition remains today.
- Missing, capped, stale, redacted, ambiguous, inaccessible, or unavailable records are unknown—not zero and not proof that a property is safe. Never create a safe/unsafe, landlord, severity, or opaque building score.

## Current jurisdiction state

- **NYC:** Read-only HPD housing-condition and DOB complaint/enforcement searches with separate sources, status/count semantics, and source-side pagination. HPD does not cover every NYC building. DOB complaints/enforcement and DOB NOW/BIS permit/C/O histories remain distinct. Current DOB NOW C/O matching is verified-BIN-only; filer/respondent addresses never establish the subject property.
- **Yonkers:** Read-only Westchester County GIS parcel lookup and official City/assessment links. City complaints and violations remain portal-linked; do not scrape or reverse-engineer CitySquared.
- **New Jersey automated sources:** NJGIN situs-address/municipality parcel lookup and NJ DCA monthly construction-permit/certificate data. DCA rows join only by exact Treasury/MOD-IV municipality code plus exact block and lot. The DCA feed is raw/unaudited, covers most but not all towns, may lag, and purges after 60 months. Permits are not complaints, inspections, or violation history. Live production verification remains pending.
- **New Jersey manual access:** DCA Bureau of Housing Inspection, Fire Safety, and Elevator Safety; a visitor-editable municipal OPRA draft; and an exact-NJGIN-municipality registry for Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, and Fort Lee. All municipality entries are manual only; this is not statewide coverage.
- **Newark public summary:** The City's official Non-Compliant Landlord List includes some property addresses and summary measures for selected patterns of housing/safety/inspection non-compliance. It is a manual source only. Measures are aggregated at landlord/controlling-owner group level and can span multiple properties; Ownr must not assign those totals to an individual address, reproduce landlord names/rankings/severity scores, or treat inclusion as a final legal determination.
- **Newark commercial health inspections:** The City Health Department provides a public address/name lookup for retail food establishment inspection reports. It is a manual, business-specific source only; food-safety findings apply to the inspected operation, not the whole building, unrelated tenants, or residential units. Ownr does not query, parse, count, or cache these reports.
- **Jersey City Open Data:** The ODC-BY zoning driveway/carport dataset is linked as a narrow manual source with a documented API. Ownr has not validated live responses, exact NJGIN block/lot matching, freshness, or rate limits; no query or source count is added.
- **NJDEP environmental records:** DataMiner / Compliance and Enforcement report access is manual research for NJDEP-regulated environmental sites, not universal housing or municipal code history. It is not queried or counted by Ownr.

## Address and matching invariants

- NJ municipality panels are selected only from the municipality field of an NJGIN-matched parcel after conservative exact name/alias normalization. Never infer a municipality from ZIP, geocoder prose, similar street name, or user-entered fragments.
- NJGIN queries use property situs `PROP_LOC` and municipality fields. Never query or expose owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names. Preserve Daniel's Law redactions.
- DCA construction-permit join: exact four-digit MOD-IV/Treasury municipality code (`CD_CODE` / `treasurycode`) plus exact text block and lot. DCA `comu` is not the parcel join key. Prefer `GIS_PIN`; `PIN_NODUP` can contain `XXXNLL` and is not always unique.
- Parcel/permit matches are tax-lot/building context, not unit-level proof. Qualifiers and source limitations must remain visible.
- Address-area behavior from 0.15.1 remains: clearing an address resets the selector to automatic detection; replacement typing stays automatic; partial edits to a nonempty address preserve a deliberate manual selection.

## Automation and source policy

- A source appearing in a registry/catalog does not mean Ownr has queried or integrated it.
- Do not scrape authenticated portals, reverse-engineer undocumented endpoints, or bypass terms/rate limits. Automated municipal or NJDEP connectors require a documented public machine-readable interface or written agency/provider authorization, plus validated schema, data use, and exact property matching.
- SeeClickFix's published CC BY-NC-SA 3.0 US terms and provider-contact requirement remain an automation gate. Ownr does not query its API.
- Jersey City's Opendatasoft Explore API is documented and the driveway/carport dataset is labelled ODC-BY, but live API responses, exact NJGIN block/lot matches, freshness, and production rate limits remain unvalidated. It stays manual-only until these checks pass.
- Newark's Non-Compliant Landlord List is an official public summary, not a case-level API. Its metrics are aggregated across a landlord/controlling-owner group and may cover multiple properties. Ownr links to the City source only; do not scrape, ingest, de-aggregate, or assign totals to addresses.
- EPA ECHO warns against large-scale or robotic queries; do not automate a per-visitor ECHO lookup. Consider only official bulk-data or explicitly approved use paths.
- OPRA drafts are editable and visitor-submitted. Ownr never transmits a request or guarantees record availability. Any form question about commercial purpose must be answered accurately by the visitor.
- Keep NJDEP/EPA environmental records distinct from municipal housing/building complaints and code enforcement. Verify a facility's published address and stable facility/PI/site ID before any future property association; proximity alone is insufficient.

## 0.15.5 scope

- Add Newark's official Non-Compliant Landlord List as a manual public-source card in the Newark municipality panel. It is a municipal summary with some listed addresses and rolling 12-month aggregate measures, not a searchable property-level history feed.
- Add Newark's official public Retail Food Establishment Health Inspection Lookup as a distinct manual address/name-searchable source. Limit it to Newark retail food establishments and do not treat food-safety reports as structural building inspections or housing/code-enforcement history.
- Explicitly prevent attribution of landlord-group totals to individual buildings. Do not reproduce owner/group names, ranks, or severity scores in Ownr.
- Correct the stale continuity statements so root handoff, project bible, README, project map, roadmap, source registry audit, and `LAST_DELIVERY.json` match the observed 0.15.4 raw-main base and prepared 0.15.5 changes.
- Preserve all seven exact-NJGIN municipality matching rules and all existing privacy, source, and licensing restrictions. No automated source, database schema, credential, or workflow change is made.

## Verification and next task

- The focused NJ registry test file is run against the current registry and matching helper; results are recorded in `docs/operations/LAST_DELIVERY.json`.
- Full repository tests, `npm run typecheck`, and `npm run build` were not run from a complete checkout/dependency environment.
- Current commit SHA, GitHub importer result, and Vercel deployment are not independently verified. Do not claim deployment.
- **Next priority:** validate Jersey City's documented ODC-BY API from the Vercel server environment, including live schema, rate limits, row date/status semantics, exact NJGIN block/lot matching, deterministic ordering, and attribution. If that gate fails, keep it manual-only and find an actually supported municipal complaint/inspection/violation feed. Do not add more manual links as a substitute for record integration.
- Do not scrape SeeClickFix, SDL, GovPilot, OPRA portals, NJDEP DataMiner, or EPA ECHO robotic endpoints.

## Owner workflow

The owner works from a phone using GitHub's web UI. Deliver a delta-only ZIP with complete changed files at exact repository-relative paths, including this root `HANDOFF.md`; no wrapper folder, workflow files, `.git`, `node_modules`, `.next`, nested ZIPs, or `uploads/` contents. The owner uploads the ZIP to `uploads/` without extracting it. Do not require local Git, terminal use by the owner, a repository ZIP, or a GitHub extension. GitHub Actions performs import; Vercel Git integration handles deployment and must be verified separately.
