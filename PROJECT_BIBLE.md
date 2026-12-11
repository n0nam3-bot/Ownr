# Ownr Project Bible

## Product identity

- **Name:** Ownr.
- **Positioning:** Public building-record lookup for renters in New York City, Yonkers, and New Jersey.
- **Primary audience:** People considering a rental who want to review reported housing problems and government violations before signing a lease.
- **Primary feature:** Address-based building history, with complaints and violations more prominent than ownership information.
- **Access policy:** Core searches and public-record results remain free and usable without accounts or paywalls. Do not introduce paid API/data services or visitor billing without explicit approval.

## Non-negotiable trust principles

- Source provenance is a first-class data model, not a citation added after the fact.
- Complaints/reports and agency-issued violations must remain distinct.
- HPD complaint problems are row-based: one complaint can contain multiple problem rows. Count distinct complaint IDs separately from problem rows.
- Preserve source statuses, dates, descriptions, and record types. An open source violation is active in the agency record; it does not prove the physical condition remains today.
- HPD classes retain their official meaning: Class A non-hazardous, Class B hazardous, Class C immediately hazardous, and Class I an order/information notice, including repair or repair/vacate orders. Explain Class C correction timing by condition; never invent a universal deadline.
- When supplied by HPD, show `RentImpairing` as a serious fire/life/health/safety designation. It is not a live inspection, does not prove the condition remains today, and is not by itself permission to stop paying rent.
- Never create a pass/fail, safe/unsafe, landlord, or opaque building score from incomplete public records.
- Missing, stale, capped, redacted, or inaccessible information is shown as such, never as zero or as evidence that a property is safe.
- Keep the source agency and link visible for each record category.

## Address discovery and geographic coverage

- Photon/OpenStreetMap address autocomplete supports NYC, Yonkers, and New Jersey. Yonkers has an on-demand, read-only Westchester County parcel/address lookup; this is parcel verification, not housing-condition history.
- NYC HPD and DOB are the existing building-condition search connectors. Yonkers has parcel lookup and official City links, but City complaints/violations history is not integrated. New Jersey now has an implemented NJGIN parcel + NJ DCA construction-permit/certificate search; production verification is pending. NJ complaints, municipal code violations, and individual inspection reports are not integrated.
- Suggestions are best-effort, limited to building-address results, debounced, cancellable, cached, filtered by selected jurisdiction, and attributed to OpenStreetMap. Show loading during debounce/fetch; do not flash a false no-results state before a request completes. Manual entry must remain available.
- The public Photon demo server has no availability guarantee and is for occasional use. Evaluate a dedicated geocoding service or self-hosting before high-volume production use.

## NYC source and matching rules

- HPD search starts with Buildings Subject to HPD Jurisdiction (`kj4p-ruqc`), joins housing-code violations (`wvxf-dwi5`) and complaint problems (`ygpa-z7cr`) by HPD Building ID, and falls back to daily condition datasets by address if the monthly building index misses or is unavailable.
- HPD's building index is broader than multiple-dwelling registrations but is not a directory of every NYC building. Do not query registration or contact datasets for the renter-search path.
- DOB complaints (`eabe-havv`), older BIS civil penalties (`3h2n-5cm9`), DOB NOW safety violations (`855j-jady`), and OATH/ECB summonses (`6bgk-3dad`) are distinct record families with different status meanings and possible overlap.
- DOB complaints, older violations, and safety violations may use a published subject-building address. ECB summonses are matched only through an HPD-linked subject-building BIN; respondent addresses identify cited parties, not necessarily the property.
- Normalize dates from source formats to `MM/DD/YYYY`; sort using the same parsed date, newest first. Keep all DOB complaints in one full-width card and DOB enforcement records in a separate full-width card. Available descriptions and relevant fields remain visible inline.
- Display NYC boroughs using documented HPD numeric `boroid` first: 1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island. Use explicit borough/district/county values next and validated ZIP inference only as fallback. Generic `NEW YORK` is not sufficient to infer Manhattan; display “Borough not confirmed” where appropriate.

## Yonkers rules

- `src/lib/jurisdictions/yonkers/parcels.mjs` performs a read-only address lookup against Westchester County's Yonkers Tax Parcels feature layer 483.
- Return parcel identifier, situs address, apartment/unit field, municipality, ZIP, state, and property-class code where published. `OWNERNAME` and `OWNERADDRESS` are excluded from query fields and output.
- Translate only verified New York property class `411` to “Apartments” using the NYS Department of Taxation and Finance reference. Unknown codes remain untranslated; property class is not unit count, occupancy, inspection, or safety status.
- Parcel information is general reference, not a survey, deed/title determination, building inspection, or safety assessment.
- Link to the official CitySquared Building Violations Registry, Housing & Buildings, complaint intake, assessment viewer, and Westchester parcel map. The complaint intake form is for filing a new complaint, not retrieving historical reports.
- No documented public address-query API or complete supported export for CitySquared building complaints/violations has been verified. Do not scrape or reverse-engineer its portal. The registry is usually updated weekly; inspection information may take up to 21 business days.
- Keep Yonkers as parcel lookup / official portal access only. Do not classify it as a live condition-record jurisdiction until a documented source and live verification support that claim.

## New Jersey parcel and permit search

- `src/lib/jurisdictions/new-jersey/records.mjs` queries NJGIN statewide parcels using only the property situs (`PROP_LOC`) and municipality (`MUN_NAME`). Never query or display owner mailing fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names. Respect Daniel's Law redactions.
- `src/app/new-jersey-search/page.tsx` renders tax-parcel matches and DCA construction permit/certificate rows. The shared search form routes New Jersey lookups to `/new-jersey-search`.
- DCA records are joined using exact `treasurycode + block + lot`, where NJGIN `CD_CODE` is the four-digit MOD-IV municipality code. DCA `comu` is a separate DCA municipality code and is not a join key. Preserve zero-padding and text identifiers.
- Prefer `GIS_PIN` for parcel identity. `PIN_NODUP` can contain `XXXNLL` for a duplicated PAMS PIN and must not be treated as a unique parcel ID in that case.
- DCA has no situs address, owner name, work description, or unit qualifier. A joined permit is tax-lot context, not proof of work in a particular apartment/condo unit. The dataset is raw/unaudited, covers most but not all municipalities, may lag two months before review, and purges rows after 60 months. Display source and limitations.
- Construction permits/certificates are not complaints, code violations, or inspection reports. An empty or unavailable result is not a clean-record finding.
- Link the DCA Bureau of Housing Inspection property-search portal as a manual path for hotels and multiple dwellings generally containing three or more units, subject to statutory exclusions and local cooperative arrangements. Some portal actions are for registered owners/authorized agents. Do not scrape or claim that this portal is an automated connector.
- NJ construction-code rules require municipal property files by block/lot that may contain permit applications, inspection reports, and correspondence. Municipality-specific complaints, violations, and inspection connectors remain future work until a documented public feed or lawful record-access process is verified.
- Keep NJGIN/DCA catalog sources `in_progress` until representative Vercel production searches validate live access, matching, freshness, and failure behavior.

## Secondary ownership principles

- Registered contacts, agents, deed parties, assessed owners, and beneficial owners are separate concepts.
- A relationship graph must explain each evidence edge. Address similarity and shared registered-agent details are discovery signals only, never proof of ownership.
- Historical records retain their effective dates and original status. Ownership, LLC/entity networks, deeds, portfolio maps, and monitoring remain deferred until renter-focused history is dependable.

## Interface principles

- One primary task on the homepage: search for a building address.
- Use a compact sans-serif interface, white/neutral surfaces, restrained archival-blue accent, plain separators, fine rules, and record-led layouts.
- No promotional feature grids, testimonials, repeated “free” claims, redundant help copy, decorative animation, gradients, glowing decorations, or excessive shadows/rounding.
- Show loading immediately during autocomplete debounce/fetch and search navigation. Disable submission while pending and block rapid duplicate submits. The area selector must filter suggestions, not merely alter the result route.
- Preserve every route, query parameter, data call, record field, source link, and interactive control when changing presentation. Read `DESIGN.md` before visitor-facing UI work.

## Technical baseline

- Next.js App Router, TypeScript, React, and Tailwind CSS.
- Vercel is the selected hosting platform. The owner reports production at `https://own-r.vercel.app`; verify deployment and health after each imported change.
- GitHub Actions only imports ZIP updates and commits to `main`; it does not publish the website. Vercel Git integration handles deployment.
- Jurisdiction-specific source adapters feed normalized search contracts, but their source record types and UI renderers must remain jurisdiction-specific.
- NYC HPD Socrata requests are cached for ten minutes. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.
- Neon PostgreSQL is planned for durable ingestion after core public-search coverage is reliable. MapLibre is planned after geospatial sources are integrated.

## Prepared release — 0.10.0

- The previous baseline contains the NYC HPD/DOB search and Yonkers parcel verification. The earlier Vercel log for commit `243a496` compiled Next.js but failed TypeScript checks; a separate 0.9.1 correction ZIP was prepared, but its import/deployment status is not assumed here.
- This release adds a New Jersey search route, shared-form routing, NJGIN parcel matching, NJ DCA construction-permit/certificate lookup, source links, explicit source limitations, a source catalog, jurisdiction documentation, and focused regression tests.
- The DCA join uses official MOD-IV/Treasury municipality code, tax block, and lot. It does not fabricate address-level detail absent from the DCA dataset.
- Focused NJ connector tests pass 9/9. TSX syntax and metadata checks are validated separately. The full project typecheck/build and live Vercel source checks remain pending because a complete repository clone/dependency installation was unavailable in the sandbox.
- Strict TypeScript remains enabled. No type suppression, compiler relaxation, owner data, or unauthorized portal scraping is introduced.

## Decisions

- Keep core search and results free and usable without an account.
- Do not require visitor login to view public building history.
- Prioritize complaints, violations, enforcement, and building-condition history; defer ownership networks, LLC research, deeds, and portfolio tools.
- Keep source-catalog status separate from actual connector/ingestion health.
- Never infer safety from missing or incomplete public records.
- Never merge record types from different jurisdictions merely to simplify rendering; use explicit type guards and jurisdiction-specific components.

## Release 0.11.0 — large history and NJ search reliability

- HPD complaints, HPD violations, and DOB history no longer render every returned row into the DOM at once. History cards start with 25 records and use a deliberate Load more action. DOB complaints and DOB enforcement remain separate cards.
- Historical view defaults to five years and offers last 12 months, 3 years, 5 years, 7 years, and all returned history. The filter does not delete data. Older records are retained in recent views unless the source status explicitly indicates closed/resolved; unknown statuses and missing/invalid dates stay visible.
- The history paging in this release is client-render paging over the connector's existing bounded response. It mitigates the observed browser freeze from hidden thousands-row DOM trees, but it is not true source-side cursor pagination. Upstream HPD/DOB caps and the DOB source-ordering audit remain future work and must not be described as solved.
- New Jersey address parsing accepts common manual input without commas. Municipality matching tolerates official suffix variations in the query but exact-filters every returned parcel. If the primary query misses, a street-only fallback is exact-filtered to the requested municipality; it cannot substitute a Leonia parcel for a Palisades Park request.
- NJ DCA transient HTTP 429/502/503/504 responses receive one bounded retry. Network/timeouts are not retried repeatedly. Parcel, permit, and condition-source statuses remain independent.
- NJ DCA lookup is capped at 150 permits, ordered newest permit date first, and its results render 25 at a time. This remains incomplete raw source data and does not provide complaints, code violations, or inspection history.
- Release marker: `0.11.0-history-paging-nj-reliability`. Import and Vercel deployment are pending; all live source checks remain pending until tested after upload.
