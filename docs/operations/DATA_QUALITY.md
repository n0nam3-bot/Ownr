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


## Yonkers parcel checks
- Match the parsed house number and street against the Westchester County Yonkers parcel layer; preserve all legitimate parcel matches at one situs address.
- Request only renter-relevant parcel fields. Do not request or display `OWNERNAME` or `OWNERADDRESS` in this phase.
- Keep parcel identifiers as text so punctuation/leading zeros are preserved.
- Translate only NYS property class `411` to “Apartments”; leave unknown codes untranslated.
- A parcel match must never be presented as a building-condition record, inspection result, unit count, title determination, or safety finding.
- Treat zero matches as “no parcel match returned,” not proof that the address or property does not exist. Treat source errors as unavailable, not zero.
- If the connector returns its 20-row cap, disclose possible additional parcels.
- CitySquared complaints/violations remain external until a documented public address-query API or complete supported export is verified. Preserve the City's weekly update / up-to-21-business-day inspection delay note.
