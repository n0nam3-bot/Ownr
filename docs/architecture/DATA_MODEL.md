# Canonical Data Model

The initial migration is `database/migrations/0001_initial_schema.sql`; seed the documented source register with `database/seeds/001_source_catalog.sql`.

| Table | Purpose |
|---|---|
| `jurisdictions` | Explicit jurisdiction boundary for every canonical property record. |
| `data_sources` | Source catalog, access, refresh policy, and integration state. |
| `data_source_jurisdictions` | Maps state/county-wide source coverage to one or more launch jurisdictions. |
| `properties` | Canonical property/building record keyed within its jurisdiction. |
| `parcels` | One or more parcel identifiers associated with a property. |
| `entities` | People, LLCs, corporations, partnerships, agencies, and unknown parties. |
| `entity_aliases` | Source-backed naming variants; aliases do not prove identity. |
| `source_records` | Immutable source-record identity and provenance metadata. |
| `property_entity_links` | Property-to-party roles with evidence class and record reference. |
| `entity_relationships` | Entity-to-entity relationships supported by a source record. |
| `property_events` | Property transaction and administrative event timeline. |
| `building_conditions` | Complaints, violations, inspections, permits, and related records. |
| `ingestion_runs` | Import status, counts, timing, and errors per data source. |

## Design notes

- Keep current and historical roles. Use `valid_from`, `valid_to`, and `is_current` only when the source justifies those values.
- Preserve the raw source status and store normalized status separately. An HPD violation marked open is active on HPD's records; do not infer that the physical condition remains present at the time of lookup.
- ACRIS and county clerk transaction parties must be modeled as transaction roles; do not infer a current-owner state without reviewing sequence and effective dates.
- Add jurisdiction-specific raw staging tables only when an actual connector requires them. Keep source payloads immutable or content-addressed.
- Use `latitude` and `longitude` for the bootstrap. Enable PostGIS and add spatial indexes only after the selected Neon extension configuration is verified.
- User accounts and saved searches are intentionally deferred from the first migration.


## Current read-only search shape

The NYC renter search currently presents HPD and DOB source rows directly from live Socrata queries. It does not write these rows into the canonical schema. Child lookups expose `retrieved`, `unavailable`, and `not_searched` states; row counts are capped query results, not lifetime totals. The planned persistent ingestion must preserve the source dataset ID, source row identifier, raw payload, observed timestamp, and exact publisher joins (HPD `buildingid`/`building_id`; DOB BIN or source-specific subject-building address) before creating normalized `properties` and `building_conditions` records. DOB complaints, BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses remain separate source families. ECB summonses require a subject-building BIN; respondent address fields are not property join keys.


## HPD registration contact roles

NYC HPD contact `type` values are preserved semantically and normalized for display. `IndividualOwner`, `CorporateOwner`, and `JointOwner` are grouped as HPD-listed owner contacts; roles such as `Agent`, `HeadOfficer`, `Officer`, `Shareholder`, `SiteManager`, and `Lessee` remain separate. These remain registration roles, not independent proof of recorded or beneficial ownership.
