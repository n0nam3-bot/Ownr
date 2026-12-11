# Source Inventory

The machine-readable inventory lives in `data/sources/catalog.json` plus `data/sources/new-jersey.json`. NJGIN's official address geocoder is now the primary New Jersey suggestion source; Photon remains available for NYC/Yonkers and as a secondary suggestion source. Address autocomplete is geocoding only, not a housing-condition connector. NYC HPD and DOB have on-demand renter-first lookup code and remain `in_progress` pending live Vercel verification.

Yonkers has an on-demand Westchester County parcel lookup in code, also `in_progress` pending live Vercel verification; Yonkers City building-condition history remains portal-linked only. New Jersey has an on-demand NJGIN parcel + NJ DCA construction-permit/certificate lookup, both `in_progress` pending live Vercel verification. Bulk ingestion and persistent snapshots are not active.

| Jurisdiction | Source | Data families | Material limitation |
|---|---|---|---|
| NJ | NJGIN `NJ_Geocode` GeocodeServer | Address suggestions/autocomplete, address candidates, municipality/county and parcel-context attributes where returned | Official statewide geocoder, used only for address discovery and parent-building normalization. It does not prove a parcel/condition-record match. Service and target-address results remain pending live Vercel verification. |
| NYC · Yonkers | OpenStreetMap via Photon | Address autocomplete | Secondary/best-effort address suggestions for NYC and Yonkers and fallback suggestions for NJ. Public Photon demo service is intended for occasional use, may throttle, and has no availability guarantee. Responses are debounced, cancellable, cached, limited to eight results, filterable by selected jurisdiction, and attributed to OpenStreetMap. |
| NYC | HPD Open Data | Live renter search through HPD building index, housing-code violations, and complaint problems | Buildings Subject to HPD Jurisdiction `kj4p-ruqc` (monthly), violations `wvxf-dwi5` (daily), complaints/problems `ygpa-z7cr` (daily). If the monthly building index misses an address or is unavailable, Ownr searches both condition datasets directly by address. Registration/contact datasets are deferred from the renter path. Complaints are not verified violations. |
| NYC | Department of Buildings Open Data | DOB complaints received, older BIS civil penalties, DOB NOW safety violations, OATH/ECB summonses | Daily / weekday sources queried live by BIN or normalized address when the source schema contains the subject building address. DOB complaints are reports; civil penalties, safety violations, and summonses have distinct semantics. Older and newer civil-penalty datasets may overlap. DOB is the main citywide condition/enforcement source for property types outside HPD's housing jurisdiction, but matching and coverage still depend on each dataset's address/BIN fields. |
| NYC | Department of City Planning PLUTO | Tax-lot land use, building class, tax class, selected unit/building characteristics | Quarterly address-matched property context for one/two-family houses, multifamily, mixed-use, commercial/office, industrial, and other land-use types. One row generally represents a tax lot; one tax lot can contain multiple buildings/uses. Not a condition, business-tenant, ownership, or live-occupancy database. |
| NYC | HPD Online | Individual building profile | Official lookup; connector/API method still needs validation. |
| NYC | ACRIS | Recorded deeds, mortgages, land records | ACRIS covers Manhattan, Queens, Bronx, Brooklyn, not Staten Island; NYC DOF restricts high-volume automated access. |
| NYC | DOF Property Data | Assessment and tax information | Values are tax-year-specific and not interchangeable. |
| NY State (relevant to NYC and Yonkers) | Department of State | LLC/corporate filing records | Agent/service-of-process data is not necessarily ownership. |
| NJ | NJGIN Parcels and MOD-IV | Parcel GIS and property tax-list attributes | `PROP_LOC` is the property situs field. Owner names are redacted from hosted datasets/services under Daniel's Law. Do not request or display owner name or mailing-address fields. Parcel attributes are not condition history. |
| NJ | NJ DCA Construction Permit Data | Construction permits and certificates | Monthly raw/unaudited Socrata data, joined to NJGIN using four-digit Treasury/MOD-IV municipality code plus exact block and lot. No property street address, geocoding, owner name, work description, or unit qualifier. Most but not all municipalities; latest two months may be unreviewed; rows purge after 60 months. Permits/certificates are not complaints, violations, or inspection reports. |
| NJ | NJ DCA Bureau of Housing Inspection | Multiple-dwelling/hotel inspection, certificates, judgments | Official property-search portal and property list are linked for manual research. Coverage generally includes hotels and multiple dwellings of three or more units subject to statutory exemptions and local cooperative arrangements. No supported machine-readable query API or complete public export has been verified for Ownr; do not scrape the portal. |
| NJ | Municipal enforcing agencies | Property files, permits, inspection reports, correspondence, code enforcement | Municipal property files are maintained by block/lot under NJ construction-code rules. Records and access vary by municipality; complaint/violation history must be sourced through a documented public feed or lawful records request. |
| NJ | NJ Property Explorer | Parcel locator | Do not promise owner-name lookup where redacted. |
| NJ | NJ Business Records | LLC/corporate records | Entity records do not establish ownership of a parcel by themselves. |
| Yonkers | Westchester County GIS — Yonkers Parcels layer 483 | Address-to-parcel lookup, parcel number, situs address, ZIP, property class | Read-only connector is implemented but remains `in_progress` until Vercel queries are verified. Owner fields are excluded. Parcel data is general reference, not a survey/title/safety record. |
| Yonkers | Building Violations Registry / CitySquared | Building code enforcement and public dashboard | Official portal link only; no documented public address-query API or complete supported export has been verified. City says weekly updates; inspection data may take up to 21 business days. |
| Yonkers | Housing & Buildings complaint intake | New complaint submission | Intake form only, not a historical complaint search. |
| Yonkers | Assessment Rolls / Online Property Viewer | Assessment, property inventory, photos | Official source link; assessment data is not a deed/title or condition record. |
| NY State · NYC + Yonkers | NYS Department of Taxation and Finance | Property classification code reference | Ownr translates verified statewide classes for common houses, apartments, lodging, restaurants, offices, retail, and other commercial uses. Unknown or local codes are not guessed. A property class is not a unit count, occupancy, tenant identity, or safety finding. |
| Yonkers | Westchester Records Online | County land records | Registration may be required for document images. |

## NYC HPD connector implementation notes
- Code: `src/lib/jurisdictions/nyc/hpd.mjs`; address parser: `src/lib/jurisdictions/nyc/address-normalize.mjs`.
- Address lookup starts from HPD Buildings Subject to HPD Jurisdiction using normalized house-number/street-name matches, common suffix variants, and optional borough/ZIP filters. If the monthly building index has no match or is unavailable, the connector falls back to direct address matching against the daily violations and complaints datasets.
- Violations and complaint problems are joined to HPD building records by their published building IDs. If the monthly building index has no match, both daily condition datasets are queried directly by address. The renter-search path does not query registration or contact records; those are deferred to the ownership phase.
- Violation records include HPD's `rentimpairing` field where returned; open rent-impairing violations are counted separately and tagged in the record list.
- `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.
- Connector status remains `in_progress` until live Vercel end-to-end requests and freshness behavior are verified.

## Yonkers parcel lookup implementation notes
- Code: `src/lib/jurisdictions/yonkers/parcels.mjs`; type declarations: `parcels.d.mts`.
- Queries Westchester County GIS Municipal Tax Parcels, Yonkers layer 483, using a safely quoted address filter against `PROPADDRESS`; common street suffix variants are supported. The layer is a public ArcGIS feature layer with query capability.
- Requests only `SBL`, `PRINTKEY`, `SWIS`, `PROPADDRESS`, `PROPAPT`, `PROPCITY`, `PROPZIP`, `PROPERTYCLASS`, municipality/state fields and object ID. `OWNERNAME` and `OWNERADDRESS` are deliberately excluded.
- Verified NYS assessment classes are translated with the shared `src/lib/property-classification.mjs` helper for houses/residences, apartments/lodging, restaurant/retail/office, and other mapped uses. Unknown or local classes remain untranslated; the label is assessment context only.
- The connector is read-only, caches requests for 15 minutes, has a 12-second timeout, and caps a lookup at 20 rows. A capped result is marked as possibly incomplete.
- Official condition-record access: CitySquared Building Violations Registry. The City says it is usually updated weekly and inspection data can take up to 21 business days. No documented public address-query API or complete supported data export has been verified. Do not scrape or reverse engineer the portal.
- The Housing & Buildings form is a complaint-intake channel, not a historical complaint feed.
- Source status remains `in_progress` until live Vercel searches verify address matching, field values, service availability, and cache behavior.

## New Jersey address geocoding implementation notes
- API route: `src/app/api/address-suggestions/route.ts`; primary NJ source: `https://geo.nj.gov/arcgis/rest/services/Tasks/NJ_Geocode/GeocodeServer/suggest`.
- Official NJGIN documentation: `https://www.nj.gov/njgin/edata/geocoding/`; address-point notes: `https://www.nj.gov/njgin/edata/addresses/`.
- The route calls NJGIN Suggest and Photon independently, prioritizes NJGIN candidates, merges duplicate labels, and preserves manual-entry behavior if suggestion providers are unavailable.
- `src/lib/geocoding/subaddress-normalize.mjs` normalizes apartment/unit/suite/room/floor/level and hash-style suffixes to the parent-building address for all supported jurisdictions while preserving locality/state/ZIP text that follows the suffix. `new-jersey-address.mjs` retains compatibility wrappers for NJ-specific suggestion logic.
- In automatic mode, NJ candidates must match the typed leading street address and locality. NYC borough, New York, and Yonkers localities cannot be redirected to NJ by a coincidental street match. The client rechecks the current query to avoid using stale suggestions.
- Geocoding is address discovery only. A geocoder suggestion does not prove that the separate NJ parcel dataset returned the property or that condition records exist. All NJ source families remain `in_progress` pending live Vercel verification.
- The user-entered apartment/floor is not used as a parcel-level identity; the shared normalizer also runs before NYC HPD/DOB and Yonkers searches. NJ parcel and permit data are building/tax-lot scope and must not be described as unit-specific.

## New Jersey parcel and construction-permit implementation notes
- Code: `src/lib/jurisdictions/new-jersey/records.mjs`; type declarations: `records.d.mts`; route: `src/app/new-jersey-search/page.tsx`.
- NJGIN official parcel page: https://www.nj.gov/njgin/edata/parcels/ . Hosted feature service: `https://services2.arcgis.com/XVOqAjTOJ5P6ngMu/ArcGIS/rest/services/Parcels_Composite_NJ_WM/FeatureServer/0`.
- Address matching uses actual property situs `PROP_LOC` and municipality `MUN_NAME`. It does not query `ST_ADDRESS`, `CITY_STATE`, `ZIP5`, or `OWNER_NAME`; the first three are owner mailing-address fields and owner names are protected/redacted.
- Parcel identity prefers `GIS_PIN`. `PIN_NODUP` may carry the `XXXNLL` duplicate marker and is not used as a unique identifier when that marker is present. Preserve MOD-IV code, block, lot, and qualifier as text.
- NJ DCA Construction Permit Data: https://data.nj.gov/Reference-Data/NJ-Construction-Permit-Data/w9se-dmra ; Socrata API: `https://data.nj.gov/resource/w9se-dmra.json`.
- DCA rows have no property street address; the only implemented join is exact `treasurycode` (NJ Treasury/MOD-IV municipality code) plus exact `block` and `lot`. NJGIN `CD_CODE` is the four-digit county/municipality MOD-IV code. DCA `comu` is a different DCA code and is not used as the parcel join key.
- Preserve source status (`P`/`C` where supplied), source description, record ID, permit number/type, permit date, certificate date, and official source query link. A permit is attached to the tax lot and cannot be assigned to a particular condo/apartment unit when there is no qualifier.
- DCA states its data is raw/unaudited, covers most but not all municipalities, may not have reviewed the most recent two months, and purges rows after 60 months. Responses at the retrieval cap are marked incomplete. Empty/unavailable results are not clean-record evidence.
- DCA BHI information: https://www.nj.gov/dca/codes/offices/housinginspection.shtml . Manual property lookup: https://serviceportal.dca.nj.gov/ultra-bhi-home/ultra-bhi-propertysearch/ . BHI scope generally covers hotels and multiple dwellings of three or more units subject to exemptions and local cooperative arrangements. No supported direct-feed ingestion is implemented.
- NJ construction-code rules require municipality-held property files by block/lot that may include permit applications, inspection reports, and correspondence. Future municipal complaint/violation integrations must use documented public feeds or lawful records requests; do not scrape authenticated portals.
- Both NJGIN and DCA remain `in_progress` until live Vercel searches validate representative address matches, source values, freshness, caps, and failure behavior.

## Sources to review before further connector work
- NYC HPD Open Data: https://www.nyc.gov/site/hpd/about/open-data.page
- NYC HPD Online: https://www.nyc.gov/site/hpd/about/hpd-online.page
- NYC ACRIS: https://www.nyc.gov/site/finance/property/acris.page
- NYC DOF property data: https://www.nyc.gov/site/finance/property/property-data-and-lot-information.page
- NY Department of State corporations: https://dos.ny.gov/corporations
- NJGIN geocoding: https://www.nj.gov/njgin/edata/geocoding/
- NJGIN address points: https://www.nj.gov/njgin/edata/addresses/
- NJGIN parcels: https://www.nj.gov/njgin/edata/parcels/
- NJ DCA construction permit data: https://data.nj.gov/Reference-Data/NJ-Construction-Permit-Data/w9se-dmra
- NJ DCA Bureau of Housing Inspection: https://www.nj.gov/dca/codes/offices/housinginspection.shtml
- NJ DCA BHI property search: https://serviceportal.dca.nj.gov/ultra-bhi-home/ultra-bhi-propertysearch/
- NJ business records: https://www.njportal.com/DOR/businessrecords/Default.aspx
- Yonkers assessment viewer: https://www.yonkersny.gov/204/Assessment-Rolls-Information-Online-Prop
- Westchester GIS Yonkers parcels layer 483: https://giswww.westchestergov.com/ArcGIS/rest/services/MunicipalTaxParcels_Query/MapServer/483
- Yonkers violations registry: https://www.yonkersny.gov/225/Building-Violations-Registry
- Yonkers Housing & Buildings: https://www.yonkersny.gov/235/Housing-Code-Enforcement
- NYS property class codes: https://www.tax.ny.gov/research/property/assess/manuals/prclas.htm
- Westchester Records Online: https://wro.westchesterclerk.com/Login/Login.aspx

## Status vocabulary
- `catalogued`: official source and limitation recorded; no ingestion claim.
- `in_progress`: connector work exists but has not passed full verification.
- `connected`: automated retrieval, normalization, tests, and successful freshness telemetry are verified.
- `blocked`: source or legal/technical restriction prevents current integration; official source links may still be provided.
- Do not change a source to `connected` merely because a link opens or a one-time file download worked.

## NYC HPD condition-history handling (2026-12-10)
- The complaints/problems dataset is row-based at the problem level. A single complaint may contain multiple reported problems; Ownr must show unique complaint IDs separately from the count of problem rows.
- Runtime searches request the 25 newest violation rows and 25 newest complaint-problem rows per matched HPD Building ID. Later pages query the original Socrata source with `$limit=25`, `$offset`, stable date-descending order, and an identifier tie-breaker; every HPD page is constrained to one verified Building ID. The connector has a 50,000-row per-source/per-building offset safety ceiling. All-time counts are separate grouped aggregates. If an aggregate fails or reaches its group safety cap, the total is unknown.
- HPD violation classes preserve source classification: A non-hazardous, B hazardous, C immediately hazardous, and I an information/order notice (including Orders to Repair and Orders to Repair/Vacate). Do not collapse Class I into a hazard class. Preserve `RentImpairing` separately from class and status. Explain correction timing by specific condition using HPD guidance; do not invent a universal deadline.
- Source responses are cached for ten minutes in the Next.js server fetch cache to reduce repeat traffic. Basic lookup does not require an NYC Open Data app token; `NYC_OPEN_DATA_APP_TOKEN` remains optional and server-only.
- Core search and public results must remain free and accountless. The NYC connector remains `in_progress` until the deployed application has been checked against the live datasets.

## NYC DOB connector implementation notes (2026-12-10)
- Code: `src/lib/jurisdictions/nyc/dob.mjs`; type declarations: `dob.d.mts`.
- The live read-only connector queries four official datasets: DOB Complaints Received (`eabe-havv`), DOB Violations (`3h2n-5cm9`), DOB Safety Violations (`855j-jady`), and DOB ECB Violations (`6bgk-3dad`).
- When an HPD building result includes a BIN, the same query also searches by BIN. If no BIN is available, the connector can match the normalized house number and street name; ZIP is added where the source provides a ZIP field.
- DOB complaints remain separately labeled as complaints received by DOB. Their presence does not mean DOB substantiated the report.
- Legacy civil penalties, DOB NOW safety violations, and OATH/ECB summonses are grouped together in one enforcement card but retain distinct record-type labels and source status/disposition fields. Do not infer a single open/closed state from an absent disposition date.
- NYC Open Data notes possible overlap between older DOB Violations and DOB Safety Violations. The UI shows returned records in one newest-first enforcement list, retains each source type, and discloses possible overlap rather than claiming the displayed row count is a unique-violation total.
- Runtime searches request the 25 newest matching rows from each DOB dataset, then request later 25-row source pages on demand. The four datasets use stable date-descending order plus source identifier tie-breakers. DOB complaint and the three separate enforcement dataset counts are queried independently with `count(*)`; enforcement pages fetch up to 25 rows from each of the three datasets before merging for display. Offset retrieval is capped at 50,000 rows per dataset. Requests remain cached for ten minutes and use the optional server-only NYC Open Data app token. DOB connector remains `in_progress` until live Vercel queries and freshness are verified.

## Address autocomplete implementation
- API route: `src/app/api/address-suggestions/route.ts` (server-side provider proxy; provider URLs are not exposed as a client integration).
- NJ primary provider: NJGIN `NJ_Geocode` GeocodeServer Suggest operation; see `docs/architecture/NEW_JERSEY_GEOCODING.md`.
- Secondary provider: Photon public geocoding API using OpenStreetMap data. Region bounding box covers NYC, Yonkers, and New Jersey; query uses the `house` layer, US country filter, location bias, and an eight-suggestion output cap.
- Client: `src/components/search-form.tsx`; debounce, abort prior request during edits, keyboard navigation, selected-area filtering and inference, loading state during debounce/fetch, manual-entry fallback, and provider attribution.
- `src/lib/geocoding/new-jersey-address.mjs` handles parent-building normalization and strict municipality-aware NJ candidate matching.
- Address suggestions are not condition-record coverage. NJGIN, NJ parcel, and DCA permit sources remain `in_progress` pending live Vercel verification.

## Visitor-facing record explanations and borough labels
- `src/lib/jurisdictions/nyc/plain-language.mjs` translates common HPD violation descriptions, complaint categories/outcomes, HPD class/status values (including known `currentstatus` values), rent-impairing flags, and known DOB record types into short plain-English explanations. Unknown values are humanized but are not assigned invented meanings. Each row starts with one concise visitor explanation and shows available source descriptions and record details inline.
- `src/lib/date-format.mjs` normalizes compact `YYYYMMDD`, ISO, US numeric, and month-name dates to `MM/DD/YYYY`; the same parser supplies chronological sorting.
- `src/app/search/page.tsx` displays DOB complaints in one card and all DOB enforcement types in a second card. Both lists show all returned details inline and sort newest first; long methodology/caveats are collapsed separately.
- Complaints are grouped by complaint ID while preserving distinct problem counts. If a grouped complaint has mixed open/closed problem statuses, the visitor sees that mixed outcome instead of one misleading status.
- `src/lib/geocoding/photon.mjs` prefers specific borough/district/county data over generic `New York` locality, then applies validated NYC ZIP fallback. HPD building results prefer the documented numeric `boroid`; otherwise use explicit county/borough or validated ZIP. A generic value `NEW YORK` is not treated as a borough; if none is available, display “Borough not confirmed.”

## Additional NYC HPD interpretation details
- Explain correction timing by specific condition using current HPD guidance: Class A is generally 90 days; Class B is generally 30 days; Class C timing varies by condition (for example, 21 days for some lead/guard/mold/pest conditions, 14 days for self-closing doors, immediate action for heat/hot water, and 24 hours for most other Class C conditions). Do not display a universal Class C deadline.
- NYC HPD source responses are cached for ten minutes in the Next.js server fetch cache. The optional `NYC_OPEN_DATA_APP_TOKEN` is server-only.

## NYC borough identifiers and source-status definitions
- NYC Open Data documents HPD borough mapping as 1=Manhattan, 2=Bronx, 3=Brooklyn, 4=Queens, 5=Staten Island. Use numeric `boroid`/borough code before text labels. A generic `NEW YORK` locality is ambiguous and must not identify Manhattan.
- HPD current-status translations are limited to known published codes. Examples include `NOT COMPLIED WITH` (a follow-up inspection found the issue still present at that inspection), `FALSE CERTIFICATION` (a reinspection found that the condition was not properly corrected), and `NO ACCESS` (the inspector could not verify the condition).
- HPD Class I is used for information/order notices, including Orders to Repair and Orders to Repair/Vacate. It is not a hazard class equivalent to A/B/C.
- `catalogued` means official source and limitations recorded, with no ingestion claim. `in_progress` means connector work exists but has not passed full verification. `connected` requires tested automated retrieval and freshness telemetry. `blocked` means source/legal/technical constraints currently prevent integration.

## Large-history presentation and retrieval boundaries
- `src/components/history-pager.tsx` presents HPD violations, HPD complaints, and DOB rows in initial batches of 25. The date selector defaults to five years and can show 12 months, 3 years, 5 years, 7 years, or all returned history. Older open/unresolved/unknown/undated rows stay visible.
- `src/lib/history-window.mjs` is a display-window rule only. It does not mutate source data or implement a storage retention cutoff.
- `src/app/new-jersey-search/permit-pager.tsx` renders NJ DCA permit rows in batches of 25. The connector requests up to 150 permit rows ordered by `permitdate DESC`.
- `src/lib/search/socrata-paging.mjs` controls initial and subsequent 25-row Socrata requests, stable ordering, HPD per-building fan-out, and separate HPD/DOB aggregate counts. `src/lib/search/history-pagination.mjs` maps later source pages into the existing history-card contract; `src/app/api/search/history-page/route.ts` exposes the validated server endpoint. `src/components/history-pager.tsx` requests the next source page only after the visitor exhausts currently loaded rows and taps Load more. `tests/socrata-paging.test.mjs` protects source limits, ordering, offsets, per-building scoping, counts, source availability, partial DOB enforcement pages, and safety boundaries. Remaining work is live production verification and possible future keyset pagination if offset limits prove insufficient.
- NJ free-form address parsing and exact municipality verification are fixture-tested, including a Leonia/Palisades Park same-street safeguard. Live Vercel verification is still required; no live parcel match is asserted from the fixture test.

## Property type and land-use context (0.14.0)
- NYC DCP PLUTO connector: `src/lib/jurisdictions/nyc/pluto.mjs`; source manifest: `data/sources/nyc-pluto.json`; official dataset `64uk-42ks`. It selects address-matched tax-lot/use/building context fields only and excludes owner-name/owner-address fields.
- Shared code translations: `src/lib/property-classification.mjs` maps verified NJ MOD-IV property classes, NYS assessment classes used by Yonkers, and NYC PLUTO land-use categories. Declarations: `property-classification.d.mts`.
- NYC PLUTO lookup requires a borough or five-digit ZIP; otherwise it returns `locality_required` and does not search across the city. It remains supplemental to DOB/HPD condition searches.
- NYC PLUTO is tax-lot level and is refreshed quarterly. It can classify one/two-family, multifamily, mixed-use, commercial/office, industrial, and other land-use lots, but does not identify business tenants, occupants, current use, complaints, violations, inspections, or ownership.
- NJ and Yonkers use their existing parcel-class fields to label houses/residential, apartments, commercial, and industrial classes where the official codes are mapped. Those labels are assessment context only.
- No additional municipal complaints/violation feed is added for NJ or Yonkers in this release. NJ BHI remains limited to its statutory/program scope and manual access path.


## NYC DOB permits and Certificates of Occupancy (0.15.0)

| Source | Dataset | Data family | Matching and limitation |
|---|---|---|---|
| NYC DOB NOW: Build | `rbx6-tga4` | Approved construction permits | Exact subject borough + house number + street variants, or verified seven-digit BIN. Excludes Electrical, Elevator, and Limited Alteration Application permit datasets. |
| NYC DOB BIS | `ipu4-2q9a` | Legacy permit issuance | Exact subject borough + house number + street variants, or verified seven-digit BIN. Dataset covers BIS-issued permits; most current permits are issued through DOB NOW. |
| NYC DOB BIS | `bs8b-p36w` | Legacy Certificates of Occupancy | Exact subject borough + house number + street variants, or verified seven-digit BIN. Published dataset states it contains C/Os issued from July 12, 2012 through March 2021; it is not the current C/O source. |
| NYC DOB NOW | `pkdm-hqz6` | Current Certificates of Occupancy | Verified seven-digit subject-building BIN only. Its `house_no`, `street_name`, and `zip_code` columns describe the building owner's or filing representative's address and are not queried or used for matching. A seed BIN comes from HPD matched-building identity or the connector's own exact address-matched DOB permit/legacy-C/O rows; enforcement respondents never seed it. |

All four datasets are queried read-only on demand, with up to 25 newest rows and an independent aggregate count per source. Source counts are not summed because DOB NOW/BIS rows may describe related permit/C/O work. Permit records do not prove that work was completed or passed inspection. C/Os are not current safety certifications. These datasets do not create a comprehensive standalone inspection-history connector. The connector remains `in_progress` pending Vercel production queries, field validation, response freshness, and representative address/BIN matching.
