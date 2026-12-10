# Data Ingestion Operations

The NYC HPD address connector is implemented as a live read-only query. It is not yet a bulk ingestion job and does not persist source payloads or normalized records into Neon. Yonkers and New Jersey ingestion connectors are not active.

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
