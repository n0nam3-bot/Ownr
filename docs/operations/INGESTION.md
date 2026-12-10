# Data Ingestion Operations

The NYC HPD and DOB address connectors are implemented as live read-only queries. The Yonkers Westchester County parcel connector is implemented as a read-only address lookup. None of these are bulk ingestion jobs, and they do not persist source payloads or normalized records into Neon. Yonkers City complaint/violation history and New Jersey condition-record connectors are not active.

## Current NYC HPD read-only lookup

The search page currently queries three NYC Open Data Socrata resources documented in `src/lib/jurisdictions/nyc/README.md`: Buildings Subject to HPD Jurisdiction, Housing Maintenance Code Violations, and Housing Maintenance Code Complaints and Problems. It joins condition records to HPD buildings using `buildingid` / `building_id`. If the monthly building index has no address match or is unavailable, the connector tries direct address queries against the two daily condition datasets. Registration and contact datasets are catalogued for later ownership work but are not queried in the renter-first search. Query failure is reported as unavailable; it is never rendered as zero records. Displayed condition counts are limited to returned rows under connector caps. The violation `rentimpairing` field is surfaced as published by HPD and counted separately for open records. No database writes occur during public search.

Do not mark the HPD source `connected` until the live Vercel deployment has successfully executed representative queries for each dataset and source freshness/response status has been verified.

## Connector lifecycle

1. Source review: confirm custodian, access method, terms, rate limits, fees, redactions, update cadence, and coverage.
2. Acquisition: retrieve through an official API, documented bulk download, GIS service, or permitted public portal.
3. Staging: preserve raw source keys and payloads with content hash and timestamps.
4. Normalization: map source fields without erasing original labels/statuses.
5. Resolution: match parcels, properties, and entities using jurisdiction-specific identifiers and documented rules.
6. Validation: run schema, duplicate, date, geography, source coverage, and regression checks.
7. Load: upsert idempotently and preserve historical snapshots.
8. Observability: write `ingestion_runs`, source freshness, record counts, and error summaries.
9. Publish: surface data only when source freshness and quality gates pass.

## Required run telemetry

- Source ID and version/configuration.
- Started/completed timestamps and terminal status.
- Records fetched, inserted, updated, rejected, and skipped.
- Duplicate and normalization statistics.
- Min/max source dates and last successful source update.
- Error category and sanitized summary.
- Request/response metadata where retention is permitted.

## Safety

Respect robots/access restrictions, terms, rate limits, API keys, paid access, and personal-data laws. Never bypass Daniel's Law redactions or high-volume ACRIS restrictions. Do not scrape a web portal unless permitted and technically appropriate; document manual-source links instead.


## NYC DOB read-only lookup

The search service also queries four official DOB Open Data resources: DOB Complaints Received (`eabe-havv`), older DOB Violations/BIS civil penalties (`3h2n-5cm9`), DOB Safety Violations/DOB NOW (`855j-jady`), and DOB ECB Violations/OATH summonses (`6bgk-3dad`). It searches by HPD-linked BINs where available and can use normalized address matching where needed. DOB complaints are not proof of substantiated conditions. Older and newer civil-penalty feeds may overlap, so the UI keeps the source families separate and does not sum them into a unique count. Each query is capped at 750 records and cached for ten minutes. Source-specific retrieval failures remain `unavailable`, not zero.

Do not mark the DOB source `connected` until live Vercel searches confirm address/BIN matches, response schemas, source statuses, freshness and rate-limit behavior.


## DOB query association rule

- For DOB Complaints Received, older DOB Violations, and DOB Safety Violations, use the subject-building address fields published by each source and include HPD-linked BIN values when available.
- For DOB ECB Violations, query only by HPD-linked subject-building BIN. `respondent_house_number`, `respondent_street`, and related respondent fields identify a cited party and must not be treated as the subject property's address. If no BIN is available, mark ECB as `not_searched` and disclose the reason.
- Preserve ECB status, hearing date, service date, severity, and violation type. Do not convert ECB status into HPD's open/closed vocabulary.


## Yonkers parcel read-only lookup

`src/lib/jurisdictions/yonkers/parcels.mjs` queries Westchester County GIS Municipal Tax Parcels, Yonkers layer 483. It returns parcel identifiers, situs address, municipality, ZIP, and supported property class information. `OWNERNAME` and `OWNERADDRESS` are excluded from the requested fields. The connector caches for 15 minutes, times out after 12 seconds, and returns at most 20 matching rows; a reached cap is disclosed.

The Yonkers Building Violations Registry is linked through CitySquared. The City says the portal is usually updated weekly and inspection data may take up to 21 business days to appear. Ownr has not verified a documented public address-query API or complete supported export for the portal, so City complaints and violations are not imported into the visitor property profile. The official complaint form is intake only. Do not scrape the portal or reverse-engineer private endpoints.

Property assessment class `411` is displayed as “Apartments” based on the NYS Tax Department code reference. Unknown codes are not translated. This classification is not a count of units, a building inspection, or a safety finding. The parcel connector remains `in_progress` until live Vercel requests are verified.
