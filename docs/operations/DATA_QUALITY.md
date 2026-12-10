# Data Quality and Freshness Gates

A connector is not production-ready until the following are tested.

## Structural checks
- Required source keys are populated and stable.
- Jurisdiction and parcel identifiers validate against the source specification.
- Duplicate records are detected without deleting legitimate multiple parcels or buildings.
- Dates parse correctly and preserve source timezone/meaning.
- Raw source status and normalized status agree with documented mapping.

## Semantic checks
- Complaints remain separate from verified violations.
- Open/closed/resolved/dismissed statuses remain distinct.
- Deed transaction parties are not mislabeled as present owners.
- Agents and registration contacts are not displayed as beneficial owners.
- Assessed value, market value, sale price, and taxable value remain separately named and dated.
- Entity relationships have source evidence and explanation.

## Freshness checks
- Compare source update date against last successful ingestion.
- Mark stale/partial sources visibly.
- Never present a failed run as a successful current refresh.
- Keep source-specific delay notes (for example, Yonkers inspection registry delay).

## Release gates
- Unit tests for normalization and status mapping.
- Golden-fixture regression tests for each jurisdiction.
- Duplicate/idempotency test.
- Entity false-positive tests for common addresses and registered agents.
- Import completeness and source-date reconciliation.
- Security review for source restrictions and protected personal data.
