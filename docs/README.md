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
- `../database/seeds/001_source_catalog.sql` — initial official source catalog seed.
- `architecture/SOURCE_INVENTORY.md` — official sources, access limits, and integration state.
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

Product priority: focused building-address lookup and renter housing history. Address suggestions cover NYC, Yonkers, and New Jersey; NYC has HPD/DOB building-condition connectors; Yonkers has parcel verification and official City links; New Jersey has implemented parcel and construction-permit/certificate lookup pending production verification. Large NYC history cards are paged in batches of 25 with a five-year default and unresolved-history retention; NJ parcel matching accepts free-form mobile addresses and exact-filters municipality fallback results. NJ complaints, violations, and inspection records remain pending. Keep complaints, violations, dates, and source provenance ahead of ownership networks. See `DESIGN.md` and `product/ROADMAP.md`.
