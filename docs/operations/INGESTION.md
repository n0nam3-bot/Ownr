# Data Ingestion Operations

No production ingestion connector is active in the bootstrap release.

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
