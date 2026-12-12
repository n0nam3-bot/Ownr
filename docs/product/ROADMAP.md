# Ownr Product Roadmap

## Product rule: free renter-first search
Core property searches and public-record results remain free to visitors. No login, subscription, paid report, or paywall. Prioritize useful building history for renters: complaints, violations, inspections, enforcement status, dates, permits where useful, and source links. Do not create a safety score or tell users a building is definitively safe/unsafe.

## Phase 0 — Bootstrap and repository foundation
- [x] Establish the Ownr repository, project rules, application shell, source catalog, schema, tests, handoff documents, and ZIP import workflow.
- [x] Import bootstrap through GitHub Actions.
- [ ] Reconcile the latest importer commit with `LAST_DELIVERY.json` and verify Vercel production health; raw source/version markers alone are not deployment proof.

## Phase 1 — NYC renter-focused housing history
- [x] Implement NYC HPD address normalization and live read-only lookup beginning with Buildings Subject to HPD Jurisdiction.
- [x] Join HPD violations and complaint problems using HPD Building IDs.
- [x] Add direct address fallback against daily complaints and violations when the monthly building index misses an address.
- [x] Keep registrations, owner contacts, and ownership-related fields out of the renter-search path until a later phase.
- [x] Count distinct complaint IDs separately from complaint problem rows.
- [x] Show HPD Class A/B/C/I labels, open/closed status, dates, source links, and conservative interpretation notes.
- [x] Surface HPD's `RentImpairing` flag and count open rent-impairing violations separately.
- [x] Replace oversized initial condition-record fetches with 25-row source-side pages and separate aggregate counts; retain an explicit 50,000-row offset safety ceiling.
- [x] Cache repeated NYC Open Data requests for ten minutes to reduce API traffic.
- [ ] Verify live deployed queries and real field values against active HPD datasets, including `rentimpairing`.
- [x] Add supplemental NYC DOB complaints, older BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses as separate read-only source families; keep status semantics and duplicate caveats intact.
- [ ] Verify deployed DOB source queries and real address/BIN matches against live NYC Open Data.
- [x] Add DOB NOW/BIS construction-permit issuance and legacy/current Certificates of Occupancy as separate source families after source and field audit.
- [ ] Add a comprehensive standalone DOB inspection-history feed after source audit; current DOB complaint rows only show inspection dates where published. Bounded elevator and boiler feed candidates are documented in `docs/architecture/NYC_DOB_INSPECTION_SOURCE_AUDIT.md`; they are not comprehensive building inspection history.
- [ ] Add address matching/reconciliation for range buildings, alternate spellings, and records without linked Building IDs.
- [x] Replace hidden thousands-row `<details>` rendering with 25-row incremental rendering for HPD violations, HPD complaints, and DOB history.
- [x] Add a five-year default history view with 12-month, 3-year, 5-year, 7-year, and all-returned-history options; never hide older open, unresolved, unknown-status, or undated records.
- [x] Implement source-side offset pagination: load the 25 newest rows initially and request later 25-row pages only when visitors ask. HPD page queries are constrained to the verified Building ID; DOB complaints and enforcement datasets retain distinct source queries.
- [x] Apply stable newest-first `$order` and identifier tie-breakers before source `$limit`/`$offset`, and calculate all-time source totals separately from first-page results.
- [ ] Evaluate a durable keyset/cursor strategy if Socrata offset depth, data churn, or agency query limits make the 50,000-row offset safety ceiling insufficient.
- [x] Standardize all public-record dates to MM/DD/YYYY and use the same parser for newest-first sorting.
- [x] Group all DOB complaints in one full-width card and all DOB penalties, safety violations, and OATH/ECB summonses in one separate enforcement card.
- [x] Collapse long methodology text separately from record content and remove repeated per-record DOB boilerplate.
- [ ] Verify mobile accessibility, large-history responsiveness, all period-filter states, error/no-result handling, response caching, source freshness, and rate-limit behavior in production.

## Phase 1.5 — Visitor experience and address discovery
- [x] Replace generic marketing/dashboard patterns with a compact, utility-first public-record search interface.
- [x] Add debounced Photon/OpenStreetMap building-address suggestions for NYC and Yonkers; NJ now uses the official NJGIN geocoder first with Photon as fallback.
- [x] Add manual-entry fallback, keyboard selection, cancellable requests, source attribution, cached responses, and filtering by selected jurisdiction.
- [x] Display Bronx as Bronx, NY using HPD numeric borough IDs and validated fallbacks; generic postal locality does not override source borough IDs.
- [x] Translate HPD/DOB rows into everyday language while keeping original agency descriptions and relevant fields visible.
- [x] Explain complaint versus violation, mixed complaint outcomes, HPD class levels, correction timing, common current-status codes, rent-impairing flags, and known DOB record types without inventing unknown meanings.
- [x] Move technical dataset IDs, raw retrieval errors, and long methodology notes behind collapsed source details.
- [x] Add visible loading during debounce/fetch, submit loading, and duplicate-submit protection.
- [x] Remove repeated free/account claims and non-task homepage sections.
- [x] Show the distinction between address suggestions and live building-condition record coverage.
- [x] Add geocoder, design-contract, cross-jurisdiction inference, and global subaddress-normalization tests.
- [x] Use the official NJGIN `NJ_Geocode` Suggest service as the primary NJ autocomplete source; keep Photon as a secondary source and for NYC/Yonkers.
- [x] Normalize apartment, unit, suite, floor, ordinal-floor, and hash-unit suffixes to the parent building address for NJ parcel lookup.
- [x] Route an automatic-area query to NJ only when an official candidate matches the typed street and municipality; do not substitute another nearby municipality.
- [ ] Verify NJGIN Suggest responses live through Vercel for `475 Grand Ave, Palisades Park, NJ 07650` and unit/floor autofill variants.
- [ ] Verify address suggestions and full visitor flow at production desktop/mobile widths, including provider outages and manual fallback.
- [ ] Evaluate a dedicated or self-hosted Photon service before sustained/high-volume use; public demo service has no availability guarantee.

## Phase 2 — Expand regional housing-history coverage
### Yonkers
- [x] Implement read-only Yonkers address-to-parcel matching through Westchester County GIS layer 483 with renter-relevant fields only.
- [x] Add official CitySquared Building Violations Registry, Housing & Buildings, complaint intake, and assessment links with the City's weekly / 21-business-day delay disclosure.
- [ ] Verify live Yonkers parcel queries on Vercel and confirm representative addresses, parcel identifiers, error handling, and caching.
- [ ] Obtain a documented public address-query API or supported complete export for Yonkers City complaints/violations. Do not scrape/reverse-engineer CitySquared.
- [ ] Add Yonkers complaint and violation history as separate cards only after source schema, status semantics, refresh cadence, and matching identifiers are validated.

### New Jersey
- [x] Implement NJGIN address-to-parcel matching using the property's situs-address field and municipality, excluding owner names and owner mailing-address fields.
- [x] Implement NJ DCA monthly construction-permit/certificate retrieval using exact MOD-IV/Treasury municipality code, block, and lot joins.
- [x] Add a dedicated New Jersey results route, mobile layout, source status, original permit fields, official record links, and explicit completeness limits.
- [x] Accept common free-form, comma-free manual addresses; exact-filter municipality and property situs after both primary and street-only fallback queries.
- [x] Add one bounded retry for transient 429/502/503/504 responses and 25-row permit rendering over a 150-row ordered source cap.
- [x] Add direct manual access to the NJ DCA Bureau of Housing Inspection, Fire Safety, and Elevator Safety portals, with program and jurisdiction scope disclosures; do not treat these as automated feeds.
- [x] Add a property-specific municipal OPRA request draft populated with the searched address and any matched NJGIN municipality, county, block, lot, qualifier, and parcel ID. The visitor must verify parcel candidates and submit the request independently.
- [x] Catalogue DCA Fire Safety, DCA Elevator Safety, and municipal construction/condition files as manual sources with explicit access and coverage limits.
- [ ] Verify NJGIN parcel search and NJ DCA integration against live Vercel searches, including municipality/tax-lot joins, source freshness, rate limits, exact-town fallback, and result caps.
- [x] Establish the initial municipality source registry with system/vendor, responsible office, official public portal/API, record categories, access method, limitations, and verification state. The first verified entry is Jersey City; the registry explicitly remains a non-statewide pilot.
- [x] Expand the manual municipality registry to Hoboken and Newark after review of official city SDL/code-enforcement and City Clerk/OPRA pages. Exact municipality matching remains based only on NJGIN parcel results; these are manual paths, not historic address-query archives.
- [x] Catalogue NJDEP's Compliance and Enforcement report portal as a separate manual environmental-record research source. It is not municipal housing-code history and is not queried or counted by Ownr.
- [x] Expand the exact-NJGIN manual municipality registry to Hillsborough Township after verifying its Open Data index, Building Department permit/inspection responsibilities, and OPRA route.
- [x] Catalogue Jersey City's ODC-BY zoning driveway/carport dataset with its public Opendatasoft API documentation and exact published fields; keep it manual-only until live API, currency, block/lot, and rate-limit verification is complete.
- [x] Add Newark's official Non-Compliant Landlord List as a manual source card; disclose rolling 12-month and landlord-group aggregation, do not assign group totals to a parcel, and do not reproduce owner names/rank/severity scores.
- [x] Add Newark's public Retail Food Establishment Health Inspection Lookup as a manual address/name-searchable commercial source; preserve food-safety scope and do not merge it with building-code or residential-condition history.
- [ ] Validate the Jersey City zoning dataset from the production server environment and implement it only as a narrow approvals source, with exact NJGIN block/lot checks and separate result semantics.
- [ ] Build NJ municipal complaint, violation, inspection, and enforcement connectors only for municipalities with documented public APIs/open datasets or agency-authorized feeds. Keep municipal schemas and matching rules separate.
- [ ] Contact SeeClickFix and complete licence/terms review for intended Ownr use and scale before considering an API connector. Do not query or bulk ingest SeeClickFix data until provider terms are cleared; its published data licence is CC BY-NC-SA 3.0 US.
- [ ] Expand the registry to the next municipality only after official department/portal links, records categories, identifiers, access conditions, and current coverage are independently verified. The current manual pilot has seven municipalities: Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, and Fort Lee. Newark's non-compliant landlord summary is a manual aggregated source, not a queryable property case history.
- [ ] Automate DCA BHI, Fire Safety, or Elevator Safety only after an officially supported machine-readable interface or authorized feed is identified. Do not scrape or reverse-engineer service portals.
- [x] Keep automated NJ permit retrieval separate from manually linked DCA portals, the visitor-editable OPRA request draft, local municipal portals, and NJDEP environmental-report links; manual sources do not contribute automated result counts.
- [ ] Maintain clear coverage distinctions: permits/certificates are not complaints, confirmed violations, or inspection reports; environmental compliance records are not municipal building-code records.

### Cross-jurisdiction
- [ ] Add a regional coverage matrix so visitors can see which datasets are available for each address.
- [ ] Add source update dates, ingestion health, and history completeness indicators for every jurisdiction.

## Phase 3 — Property types and broader building details
- [x] Add shared official property-class translations for NJ MOD-IV, NYS assessment classes, and NYC PLUTO land-use codes to identify houses, multifamily, mixed-use, commercial/office, retail/restaurant, and industrial premises where published.
- [x] Add NYC DCP PLUTO address-to-tax-lot property context with selected fields, owner fields excluded, borough/ZIP disambiguation, and explicit tax-lot limitations.
- [ ] Verify live NYC PLUTO matching, response fields, cache behavior, and quarterly dataset freshness in Vercel for all five boroughs and representative house/business premises.
- [ ] Verify NJ and Yonkers class code examples against live parcel results; preserve municipal/local unknown codes without guessing.
- [x] Add NYC DOB NOW/BIS permit issuance and legacy/current Certificates of Occupancy with per-source matching/count semantics and documented exclusions.
- [ ] **Next code upgrade:** Add source-side next-page retrieval for all four DOB permit and Certificate of Occupancy feeds. The current connector loads the newest 25 per dataset and links to the full agency sources. Follow `docs/architecture/NYC_DOB_PROPERTY_PAGINATION.md`; keep independent source counts and the verified-BIN-only rule for current DOB NOW C/O.
- [ ] Add comprehensive DOB inspection-history records after source audit; do not infer an inspection result from a permit or C/O. The current elevator and boiler candidates are narrower equipment-specific sources, not a comprehensive inspection feed.
- [ ] Add municipal complaints, code violations, inspections and enforcement for NJ and Yonkers only when documented public feeds or lawful supported record access are verified.
- [ ] Add reliable property maps using public/free parcel and GIS sources.

## Phase 4 — Ownership and entity research
- [ ] Review ACRIS access limits and transaction-party semantics.
- [ ] Add deed/mortgage timeline and transaction roles without overstating current ownership.
- [ ] Integrate NY/NJ corporate entity records where lawfully and technically supported.
- [ ] Add evidence-backed LLC/owner connections and related-property research.
- [ ] Respect Daniel's Law and all privacy redactions.

## Phase 5 — Optional user tools
- [ ] Saved buildings and private research lists, while keeping public search free.
- [ ] Change alerts only after ingestion reliability and source refresh schedules are demonstrated.
- [ ] Shareable property research pages with source citations and clear limitations.

## Current raw-main baseline and prepared release — 2026-12-12
- The inspected raw `main` source snapshot used as the base for this delta shows package version `0.15.4` and application release marker `0.15.4-nj-municipal-registry-expansion-bayonne-east-orange-fort-lee`. The seven-municipality NJ registry is present in the same raw-main snapshot.
- The latest full commit SHA/`git log -1`, GitHub importer result, and Vercel deployment were not independently verified. Do not infer importer completion or production health from raw source markers or a prepared ZIP.
- The checked-in continuity records lagged the inspected code baseline and are reconciled by the prepared 0.15.5 delta. `LAST_DELIVERY.json` records the release as prepared, not imported or deployed.
- 0.15.4 contains the seven-town manual registry, narrow Jersey City ODC-BY zoning driveway/carport dataset reference, and NJDEP environmental-report catalogue. 0.15.3 added Hoboken/Newark and NJDEP access; 0.15.2 added the Jersey City manual registry pilot; 0.15.1 added DCA manual inspection links, an editable OPRA draft, and the address-area reset; 0.15.0 added separate DOB NOW/BIS permit and C/O history source families.
- Current DOB NOW C/O uses verified BINs only; filer-address fields are never used for subject-building matching, and DOB enforcement respondent records never seed BIN identity.

## Release policy
Do not mark a data feature complete based on UI or mocked tests alone. Every automated source integration requires live access verification, source field validation, integration tests, freshness reporting, coverage limitations, and clear public interpretation. A catalogued or manually linked source is not an automated connector.

## Prepared replacement delta — 0.15.5 Newark public health and landlord sources
- Adds the official Newark Non-Compliant Landlord List as a manual-only source in the exact-NJGIN-matched Newark panel. Its rolling-period measures are aggregated at landlord/controlling-owner-group level and may span multiple properties; Ownr links to the original City source without assigning group totals to an individual address or reproducing owner/group names, ranks, severity scores, or aggregate counts.
- Adds Newark's public Retail Food Establishment Health Inspection Lookup as a separate manual address/name-searchable source. The City says covered establishments are to be inspected at least once per year. This source concerns food-safety inspections of the inspected operation, not structural building conditions, unrelated tenants, housing, or general code enforcement.
- Neither source is queried, scraped, parsed, cached, or included in automated result counts. A missing result is not proof of no inspection, violation, complaint, or condition history.
- Corrects stale continuity statements across the root handoff, README, project bible/map, roadmap, NJ source registry/audit, and delivery manifest, using the inspected raw-main 0.15.4 code as the base.
- Adds focused regression coverage for manual-only access, address/name lookup scope, and aggregation protections. No automated municipal connector, database schema, credentials, or workflow changes are included. Full repository tests, typecheck, build, importer result, and Vercel deployment remain independently unverified.

## Superseded prepared release — 0.15.3 NJ municipal registry expansion
- Adds official Hoboken SDL and City Clerk/OPRA sources and Newark Code Enforcement and City Clerk/OPRA sources.
- Retains Jersey City sources and the SeeClickFix API licence/provider-contact gate.
- Adds a separate NJDEP environmental report access catalogue and documentation; it is manual-only, not a municipal housing-code feed, and is not queried or counted.
- Keeps NJ municipal registry status `pilot_not_statewide` and exact NJGIN municipality matching.
- Focused regression tests cover town matching, source states, official links, NJDEP catalogue limitations, and the SeeClickFix gate. Full repository tests/typecheck/build, importer result, and Vercel production checks remain pending for this prepared delta.


## Next New Jersey engineering gate
- Validate the Jersey City open-data endpoint live from the Vercel server environment. Confirm schema, row dates, ODC-BY attribution, source refresh, rate limits, and deterministic address + NJGIN block/lot matching before implementing any automated lookup.
- Continue municipal inventory for real complaint, inspection, violation, and enforcement datasets. Do not treat general police/service calls, planning documents, environmental facility records, or permit-only datasets as building-condition history.
- Do not automate EPA ECHO robotic queries; use only an explicitly supported data-download or approved access path after reviewing EPA's current guidance.
