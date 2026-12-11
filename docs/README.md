# Documentation Index

## Product and continuity
- `../MASTER_PROMPT.md` — product mission, operating rules, and continuity workflow.
- `../PROJECT_BIBLE.md` — product principles and decisions.
- `../PROJECT_MAP.md` — repository layout.
- `../HANDOFF.md` — current verified state and next priority.
- `product/ROADMAP.md` — sequenced product delivery plan.
- `product/DECISIONS.md` — durable product and architecture decisions.

## Architecture
- `architecture/INVARIANTS.md` — rules that protect data meaning and trust.
- `architecture/DATA_MODEL.md` — canonical record and relationship model.
- `architecture/SOURCE_INVENTORY.md` — official sources, access limits, and integration state.
- `architecture/NEW_JERSEY_GEOCODING.md` — NJGIN official address suggestions, exact municipality matching, and verification boundaries.
- `architecture/PROPERTY_TYPE_COVERAGE.md` — house, multifamily, mixed-use, commercial, and industrial property classification coverage and limits.
- `architecture/NYC_DOB_PROPERTY_RECORDS.md` — NYC DOB NOW/BIS permit and Certificate of Occupancy sources, field matching rules, and coverage limits.
- `architecture/SUBADDRESS_NORMALIZATION.md` — shared apartment/unit/suite/room/floor normalization for NYC, Yonkers, and New Jersey.
- `../database/seeds/001_source_catalog.sql` — initial official source catalog seed.
- `../src/lib/jurisdictions/nyc/README.md` — NYC HPD and DOB read-only lookups, joins, field semantics, result limits, and verification state.
- `operations/HOSTING.md` — Vercel production hosting and the separate GitHub ZIP-import responsibility.
- `architecture/ENTITY_RESOLUTION.md` — explainable identity and relationship matching.

## Operations
- `operations/INGESTION.md` — connector operating requirements.
- `operations/ZIP_IMPORT.md` — first-time and ongoing ZIP importer procedure.
- `operations/DATA_QUALITY.md` — validation, freshness, and quality gates.
- `operations/SESSION_RECORDS.md` — chronological work record.
- `operations/LAST_DELIVERY.json` — latest delivery manifest and verification evidence.

Product priority: focused building-address lookup and renter housing history. Address suggestions use NJGIN as the primary New Jersey source and Photon for NYC/Yonkers and as a secondary NJ source; live condition records cover NYC HPD/DOB, while Yonkers has a read-only Westchester County parcel lookup and official City record links. New Jersey condition records are not connected. Keep complaints, violations, dates and source provenance ahead of ownership networks. See `DESIGN.md` and `docs/product/ROADMAP.md`.

- [NYC history pagination](architecture/NYC_HISTORY_PAGINATION.md) — source-side 25-row HPD/DOB page requests, count semantics, and safety limits.

- [Property-type coverage](architecture/PROPERTY_TYPE_COVERAGE.md) documents NYC PLUTO tax-lot context and NJ/NYS assessment-class translations.
