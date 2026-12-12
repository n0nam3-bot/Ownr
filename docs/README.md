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
- `architecture/NJ_MUNICIPAL_SOURCE_REGISTRY.md` — municipality-specific New Jersey manual access paths and exact NJGIN matching rules.
- `architecture/NJDEP_ENVIRONMENTAL_SOURCE_ACCESS.md` — statewide NJDEP environmental report categories, limits, and automation gate.
- `architecture/NJ_MUNICIPAL_OPEN_DATA_AUDIT.md` — Jersey City open-data API candidate, Hillsborough/Bayonne/East Orange/Fort Lee municipal sources, and NJDEP/EPA automation boundaries.
- `../database/seeds/001_source_catalog.sql` — initial official source catalog seed.
- `../src/lib/jurisdictions/nyc/README.md` — NYC HPD and DOB read-only lookups, joins, field semantics, result limits, and verification state.
- `../src/lib/jurisdictions/new-jersey/README.md` — NJGIN parcel matching, NJ DCA permit joins, and source limitations.
- `operations/HOSTING.md` — Vercel production hosting and the separate GitHub ZIP-import responsibility.
- `architecture/ENTITY_RESOLUTION.md` — explainable identity and relationship matching.

## Operations
- `operations/INGESTION.md` — connector operating requirements.
- `operations/ZIP_IMPORT.md` — first-time and ongoing ZIP importer procedure.
- `operations/DATA_QUALITY.md` — validation, freshness, and quality gates.
- `operations/SESSION_RECORDS.md` — chronological work record.
- `operations/LAST_DELIVERY.json` — latest delivery manifest and verification evidence.

Product priority: focused property-address lookup and renter housing history. NYC has read-only HPD/DOB connectors; Yonkers has parcel verification and official City links; New Jersey has NJGIN parcel and NJ DCA permit context, plus manual-only State and seven-municipality research routes. Manual links are not automated record retrieval.
