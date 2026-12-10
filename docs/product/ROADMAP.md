# Ownr Product Roadmap

## Product rule: free renter-first search
Core property searches and public-record results remain free to visitors. No login, subscription, paid report, or paywall. Prioritize a useful building history for renters: complaints, violations, inspections, enforcement status, dates, and source links. Do not create a safety score or tell users a building is definitively safe/unsafe.

## Phase 0 — Bootstrap and repository foundation
- [x] Establish the Ownr repository, project rules, application shell, source catalog, schema, tests, handoff documents, and ZIP import workflow.
- [x] Import bootstrap through GitHub Actions.
- [ ] Confirm Vercel deployment and production health endpoint.

## Phase 1 — NYC renter-focused housing history
- [x] Implement NYC HPD address normalization and live read-only lookup beginning with Buildings Subject to HPD Jurisdiction.
- [x] Join HPD violations and complaint problems using HPD Building IDs.
- [x] Add direct address fallback against daily complaints and violations when the monthly building index misses an address.
- [x] Keep registrations, owner contacts, and ownership-related fields out of the renter-search path until a later phase.
- [x] Count distinct complaint IDs separately from complaint problem rows.
- [x] Show HPD Class A/B/C/I labels, open/closed status, dates, source links, and conservative interpretation notes.
- [x] Surface HPD's `RentImpairing` flag and count open rent-impairing violations separately.
- [x] Increase condition-record retrieval to 5,000 rows per dataset query and flag when the cap is reached.
- [x] Cache repeated NYC Open Data requests for ten minutes to reduce API traffic.
- [ ] Verify live deployed queries and real field values against the active HPD datasets (building index, violations, complaints), including the `rentimpairing` field.
- [x] Add supplemental NYC DOB complaints, older BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses as separate read-only source families; keep status semantics and duplicate caveats intact.
- [ ] Verify deployed DOB source queries and real address/BIN matches against live NYC Open Data.
- [ ] Add DOB permits and inspection records after source audit.
- [ ] Add address matching/reconciliation for range buildings, alternate address spellings, and complaint/violation records without linked Building IDs.
- [x] Let visitors expand beyond the first ten violation and complaint records up to the current source response cap.
- [ ] Build a complete, readable history timeline with source-backed pagination/continuation for buildings with extensive records.
- [x] Standardize all public-record dates to MM/DD/YYYY and use the same parser for newest-first sorting.
- [x] Group all DOB complaints in one card and all DOB penalties, safety violations, and OATH/ECB summonses in one separate enforcement card; show all returned record details inline.
- [x] Collapse long methodology text separately from record content and remove repeated per-record DOB boilerplate.
- [ ] Verify mobile accessibility, error states, no-result handling, response caching, source freshness, and rate-limit behavior.

## Phase 1.5 — Visitor experience and address discovery
- [x] Replace generic marketing/dashboard patterns with a compact, utility-first public-record search interface.
- [x] Add debounced Photon/OpenStreetMap building-address suggestions for NYC, Yonkers, and New Jersey.
- [x] Add manual-entry fallback, keyboard selection, cancellable requests, source attribution, cached responses, and filtering by the selected jurisdiction.
- [x] Display Bronx as Bronx, NY using HPD numeric borough IDs, explicit borough/county/district fields, and validated ZIP fallbacks; generic postal locality does not override source borough IDs.
- [x] Translate HPD/DOB rows into clear everyday language while keeping available original agency descriptions and relevant fields visible inline.
- [x] Explain complaint versus violation, mixed complaint outcomes, HPD class levels and condition-specific correction timing, common current-status codes, rent-impairing flags, and known DOB record types without inventing unknown code meanings.
- [x] Move technical dataset IDs, raw retrieval errors, and long methodology notes behind collapsed source-details sections.
- [x] Add visible loading immediately during the debounce and fetch, plus submit loading and duplicate-submit protection.
- [x] Remove repeated free/account claims, unnecessary instructions, and non-task homepage sections.
- [x] Show the distinction between address suggestions and live building-condition record coverage.
- [x] Add geocoder, design-contract, and cross-jurisdiction inference tests.
- [ ] Verify Photon autocomplete with live Vercel requests and representative NYC/Yonkers/NJ addresses.
- [ ] Verify the interface at production desktop/mobile widths and test the entire visitor journey.
- [ ] Evaluate a dedicated or self-hosted Photon service before sustained/high-volume use; public demo service has no availability guarantee.

## Phase 2 — Expand regional housing-history coverage
- [x] Implement read-only Yonkers address-to-parcel matching through Westchester County GIS layer 483; return parcel ID, situs address, municipality, ZIP, and supported property class only.
- [x] Add official Yonkers CitySquared Building Violations Registry, Housing & Buildings, complaint intake, and assessment viewer links with the City's weekly / 21-business-day delay disclosure.
- [ ] Verify live Yonkers parcel queries on Vercel and confirm representative addresses, parcel identifiers, error handling, and caching.
- [ ] Obtain a documented public address-query API or supported complete export for Yonkers City complaints/violations before attempting in-app history integration. Do not scrape/reverse-engineer CitySquared.
- [ ] Add Yonkers complaint and violation history as separate record cards only after source schema, status semantics, refresh cadence, and matching identifiers are validated.
- [ ] Build New Jersey housing/building enforcement integrations by municipality and county where sources permit.
- [ ] Add a regional coverage matrix so visitors can see which datasets are available for each address.
- [ ] Add source update dates, ingestion health, and history completeness indicators for every jurisdiction.

## Phase 3 — Broader building details
- [ ] Add NYC Department of Finance building/parcel/assessment facts and explain tax-year context.
- [ ] Add permits, inspections, and other building information after source audit.
- [ ] Add reliable geocoding and property maps using public/free sources.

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

## Release policy
Do not mark a data feature complete based on UI or mocked tests alone. Every source integration requires live access verification, source field validation, integration tests, freshness reporting, coverage limitations, and clear public interpretation.
