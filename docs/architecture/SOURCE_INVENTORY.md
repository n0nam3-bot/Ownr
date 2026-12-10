# Source Inventory

The machine-readable inventory lives in `data/sources/catalog.json`. Address autocomplete code is implemented through Photon/OpenStreetMap for NYC, Yonkers, and New Jersey and remains `in_progress` until live Vercel requests are verified; this is geocoding only, not a housing-condition connector. NYC HPD and DOB have on-demand renter-first lookup code and remain `in_progress` pending live Vercel verification. Yonkers has an on-demand Westchester County parcel lookup in code, also `in_progress` pending live Vercel verification; Yonkers City building-condition history remains portal-linked only. Bulk ingestion and persistent snapshots are not active.

| Jurisdiction | Source | Data families | Material limitation |
|---|---|---|---|
| NYC · Yonkers · NJ | OpenStreetMap via Photon | Address autocomplete | Best-effort building-address suggestions across the three target areas. Suggestions do not establish that condition records exist. Public Photon demo service is intended for occasional use, may throttle, and has no availability guarantee; use a dedicated or self-hosted service for higher volume. Responses are debounced, cancellable, cached, limited to eight results, filterable by selected jurisdiction, and attributed to OpenStreetMap. Loading appears during debounce and fetch; manual entry remains available when suggestions fail. |
| NYC | HPD Open Data | Live renter search through HPD building index, housing-code violations, and complaint problems | Buildings Subject to HPD Jurisdiction `kj4p-ruqc` (monthly), violations `wvxf-dwi5` (daily), complaints/problems `ygpa-z7cr` (daily). If the monthly building index misses an address or is unavailable, Ownr searches both condition datasets directly by address. Registration/contact datasets are deferred from the renter path. Complaints are not verified violations. HPD's Rent-Impairing flag is surfaced as a source field when provided. Lookup is read-only and does not yet persist records. |
| NYC | Department of Buildings Open Data | DOB complaints received, older BIS civil penalties, DOB NOW safety violations, OATH/ECB summonses | Daily / weekday sources queried live by BIN or normalized address when the source schema contains the subject building address. DOB complaints are reports; civil penalties, safety violations, and summonses have distinct semantics. Older and newer civil-penalty datasets may overlap. ECB summonses are matched only by an HPD-linked BIN; respondent addresses are not treated as building addresses. Read-only and capped at 750 rows per dataset/query. |
| NYC | HPD Online | Individual building profile | Official lookup; connector/API method still needs validation. |
| NYC | ACRIS | Recorded deeds, mortgages, land records | ACRIS covers Manhattan, Queens, Bronx, Brooklyn, not Staten Island; NYC DOF restricts high-volume automated access. |
| NYC | DOF Property Data | Assessment and tax information | Values are tax-year-specific and not interchangeable. |
| NY State (relevant to NYC and Yonkers) | Department of State | LLC/corporate filing records | Agent/service-of-process data is not necessarily ownership. |
| NJ | NJGIN Parcels and MOD-IV | Parcel GIS and property tax-list attributes | Owner names are redacted from hosted datasets/services under Daniel's Law; county data may not edge-match. |
| NJ | NJ Property Explorer | Parcel locator | Do not promise owner-name lookup where redacted. |
| NJ | NJ Business Records | LLC/corporate records | Entity records do not establish ownership of a parcel by themselves. |
| Yonkers | Westchester County GIS — Yonkers Parcels layer 483 | Address-to-parcel lookup, parcel number, situs address, ZIP, property class | Read-only connector is implemented but remains `in_progress` until Vercel queries are verified. Owner fields are excluded. Parcel data is general reference, not a survey/title/safety record. |
| Yonkers | Building Violations Registry / CitySquared | Building code enforcement and public dashboard | Official portal link only; no documented public address-query API or complete supported export has been verified. City says weekly updates; inspection data may take up to 21 business days. |
| Yonkers | Housing & Buildings complaint intake | New complaint submission | Intake form only, not a historical complaint search. |
| Yonkers | Assessment Rolls / Online Property Viewer | Assessment, property inventory, photos | Official source link; assessment data is not a deed/title or condition record. |
| NY State · NYC + Yonkers | NYS Department of Taxation and Finance | Property classification code reference | Ownr translates only code 411 to Apartments; unknown codes are not guessed. A property class is not a unit count or safety finding. |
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
- New York property class 411 is translated to “Apartments” using the NYS Tax Department property classification reference. Unknown class codes remain codes.
- The connector is read-only, caches requests for 15 minutes, has a 12-second timeout, and caps a lookup at 20 rows. A capped result is marked as possibly incomplete.
- Official condition-record access: CitySquared Building Violations Registry. The City says it is usually updated weekly and inspection data can take up to 21 business days. No documented public address-query API or complete supported data export has been verified. Do not scrape or reverse engineer the portal.
- The Housing & Buildings form is a complaint-intake channel, not a historical complaint feed.
- Source status remains `in_progress` until live Vercel searches verify address matching, field values, service availability, and cache behavior.

## Sources to review before further connector work

- NYC HPD Open Data: https://www.nyc.gov/site/hpd/about/open-data.page
- NYC HPD Online: https://www.nyc.gov/site/hpd/about/hpd-online.page
- NYC ACRIS: https://www.nyc.gov/site/finance/property/acris.page
- NYC DOF property data: https://www.nyc.gov/site/finance/property/property-data-and-lot-information.page
- NY Department of State corporations: https://dos.ny.gov/corporations
- NJGIN parcels: https://www.nj.gov/njgin/edata/parcels/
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

Do not change a source to `connected` merely because a link opens or a one-time file download worked.


## NYC HPD condition-history handling (2026-12-10)

- The complaints/problems dataset is row-based at the problem level. A single complaint may contain multiple reported problems; Ownr must show unique complaint IDs separately from the count of problem rows.
- The violation and complaint queries are bounded at 5,000 rows each per address lookup. A response at the cap is explicitly marked as possibly incomplete.
- HPD violation classes preserve source classification: A non-hazardous, B hazardous, C immediately hazardous, and I an information/order notice (including Orders to Repair and Orders to Repair/Vacate). Do not collapse Class I into a hazard class. Preserve `RentImpairing` separately from class and status. Explain correction timing by specific condition using HPD guidance: A generally 90 days; B generally 30 days; C varies (21 days for some lead/guard/mold/pest conditions, 14 days for self-closing doors, immediate action for heat/hot water, and 24 hours for most others).
- Source responses are cached for ten minutes in the Next.js server fetch cache to reduce repeat traffic. Basic lookup does not require an NYC Open Data app token; `NYC_OPEN_DATA_APP_TOKEN` remains optional.
- Core search and public results must remain free and accountless.
- The NYC connector remains `in_progress` until the deployed application has been checked against the live datasets.


## NYC DOB connector implementation notes (2026-12-10)

- Code: `src/lib/jurisdictions/nyc/dob.mjs`; type declarations: `dob.d.mts`.
- The live read-only connector queries four official datasets: DOB Complaints Received (`eabe-havv`), DOB Violations (`3h2n-5cm9`), DOB Safety Violations (`855j-jady`), and DOB ECB Violations (`6bgk-3dad`).
- When an HPD building result includes a BIN, the same query also searches by BIN. If no BIN is available, the connector can match the normalized house number and street name; ZIP is added where the source provides a ZIP field.
- DOB complaints remain separately labeled as complaints received by DOB. Their presence does not mean DOB substantiated the report.
- Legacy civil penalties, DOB NOW safety violations, and OATH/ECB summonses are grouped together in one enforcement card but retain their distinct record-type labels and source status/disposition fields. Do not infer a single open/closed state from an absent disposition date.
- NYC Open Data notes possible overlap between older DOB Violations and DOB Safety Violations. The UI shows returned records in one newest-first enforcement list, retains each source type, and discloses possible overlap rather than claiming that the displayed row count is a unique-violation total.
- Each dataset request is capped at 750 rows, cached for ten minutes, and uses the optional server-only `NYC_OPEN_DATA_APP_TOKEN`.
- DOB connector remains `in_progress` until live Vercel queries, returned values, source freshness, and representative address matches are verified.


## Address autocomplete implementation

- API route: `src/app/api/address-suggestions/route.ts` (server-side proxy; provider URL is not exposed as a client integration).
- Normalizer: `src/lib/geocoding/photon.mjs`; type declarations: `photon.d.mts`.
- Provider: Photon public geocoding API using OpenStreetMap data. Region bounding box covers NYC, Yonkers, and New Jersey; query uses the `house` layer, US country filter, location bias, and an eight-suggestion output cap.
- Client: `src/components/search-form.tsx`; debounce, abort prior request during edits, keyboard navigation, selected-area filtering and inference, loading state during debounce/fetch, manual-entry fallback, and OpenStreetMap attribution.
- This adapter resolves address candidates only. It does not add building-condition records for Yonkers or NJ.
- Provider limitation: public Photon demo service is best-effort, intended for occasional requests and has no availability guarantee. Evaluate dedicated or self-hosted Photon if usage grows.


## Visitor-facing record explanations and borough labels

- `src/lib/jurisdictions/nyc/plain-language.mjs` translates common HPD violation descriptions, complaint categories/outcomes, HPD class/status values (including known `currentstatus` values), rent-impairing flags, and known DOB record types into short plain-English explanations. Unknown values are humanized but are not assigned invented meanings. Each row starts with one concise visitor explanation and shows available source descriptions and record details inline.
- `src/lib/date-format.mjs` normalizes compact `YYYYMMDD`, ISO, US numeric, and month-name dates to `MM/DD/YYYY`; the same parser supplies chronological sorting.
- `src/app/search/page.tsx` displays DOB complaints in one card and all DOB enforcement types in a second card. Both lists show all returned details inline and sort newest first; long methodology/caveats are collapsed separately.
- Complaints are grouped by complaint ID while preserving distinct problem counts. If a grouped complaint has mixed open/closed problem statuses, the visitor sees that mixed outcome instead of one misleading status.
- `src/lib/geocoding/photon.mjs` prefers specific borough/district/county data over generic `New York` locality, then applies validated NYC ZIP fallback. Queens ZIPs `11004`/`11005` are explicit exceptions; other `110xx` ZIPs are not assumed to be Queens. HPD building results prefer the documented numeric `boroid`; numeric Boro codes in `boro` are also normalized. A generic HPD text value `NEW YORK` is not treated as a borough; use the numeric `boroid`, an explicit county/borough, or a validated ZIP. If none is available, display “Borough not confirmed.”
- `src/lib/jurisdictions/nyc/address-normalize.mjs` keeps the raw borough alias used by HPD records separate from parsing the generic postal city.


## Borough identifiers and plain-language status definitions (2026-12-10)

- NYC Open Data documents HPD's `boroid`/Boro code mapping as 1=Manhattan, 2=Bronx, 3=Brooklyn, 4=Queens, 5=Staten Island. Use the numeric ID before any text label. Generic text `NEW YORK` is ambiguous and never identifies a borough by itself. Use the numeric ID, explicit borough/county, or validated ZIP; otherwise display “Borough not confirmed.”
- HPD current status descriptions are translated only for known published codes. Examples include `NOT COMPLIED WITH` (follow-up inspection found the issue still present at that inspection), `FALSE CERTIFICATION` (reinspection found the condition was not properly corrected), and `NO ACCESS` (the inspector could not verify the condition).
- HPD's Class I is used for information/order notices, including Orders to Repair and Orders to Repair/Vacate. It is not a hazard class equivalent to A/B/C.
- Official interpretive references: https://www.nyc.gov/site/hpd/services-and-information/clear-violations.page and https://www.nyc.gov/site/hpd/services-and-information/penalties-and-fees.page.
