# Ownr Project Map

```text
.
├── AGENTS.md                         # Repository-specific agent rules
├── HANDOFF.md                        # Verified current state and next task
├── MASTER_PROMPT.md                  # Product and continuity instructions
├── PROJECT_BIBLE.md                  # Product identity and non-negotiable principles
├── PROJECT_MAP.md                    # This structure map
├── README.md                         # Setup and product overview
├── DESIGN.md                         # Visual design system and UI quality contract
├── package.json                      # App scripts and runtime dependencies
├── .env.example                      # Safe environment-variable template
├── data/sources/catalog.json         # Shared official source catalog; catalogued != ingested
├── data/sources/new-jersey.json      # NJ DCA source scope and limitations
├── database/                         # Canonical PostgreSQL migrations and seeds
├── ingestion/                        # Source connectors, normalizers, scheduled jobs
├── docs/
│   ├── architecture/                 # Invariants, schema, source inventory, matching
│   ├── operations/                   # Ingestion, hosting, quality, session and delivery logs
│   └── product/                      # Roadmap and decisions
├── scripts/import_zip.py             # ZIP path validation/extraction helper
├── tests/                            # Connector, UX-contract, importer and regression tests
├── src/
│   ├── app/                          # Next.js pages and API endpoints
│   │   └── api/
│   │       ├── address-suggestions/  # Server-side Photon address autocomplete proxy
│   │       ├── health/               # Release and coverage status
│   │       └── search/               # Read-only building-record search
│   ├── components/                   # Search form, autocomplete, navigation, source UI, history paging
│   └── lib/
│       ├── data-sources/              # Catalog types and access
│       ├── geocoding/                 # Photon/OpenStreetMap normalization and borough labels
│       ├── db/                        # Server-side Neon client
│       ├── jurisdictions/             # Region registry and jurisdiction policies
│       │   ├── nyc/                   # HPD/DOB adapters and plain-language explanations
│       │   ├── yonkers/               # County parcel lookup and source constraints
│       │   └── new-jersey/            # NJGIN parcels, DCA permit join, official source limits
│       ├── search/                    # Cross-jurisdiction server search service/contract
│       ├── history-window.mjs          # 1/3/5/7/all history views; retain old unresolved/unknown records
│       ├── date-format.mjs             # Shared public-record date parsing/formatting/sorting
│       ├── date-format.d.mts           # Date utility TypeScript declarations
│       ├── release.ts                 # Application release marker
│       └── entity-resolution/         # Explainable relationship matching (planned)
└── uploads/                           # ZIP-import inbox (not included in source deliveries)
```

The installed GitHub import workflow is at `.github/workflows/import-zip.yml`. Ordinary update ZIPs must not contain workflow changes.

## Address discovery

- `src/app/api/address-suggestions/route.ts` — server-side Photon proxy with jurisdiction filtering.
- `src/lib/geocoding/photon.mjs` — Photon result normalization, region inference, and selected-region filtering.
- `src/components/search-form.tsx` — debounced, keyboard-accessible typeahead and submit loading lock.
- `tests/address-suggestions.test.mjs` — NYC/Yonkers/New Jersey fixture normalization and filtering.

## Plain-language records

- `src/lib/jurisdictions/nyc/plain-language.mjs` — documented explanations for HPD classes, complaints, status descriptions, rent-impairing flags, and common DOB record types.
- `src/app/search/page.tsx` — record rows preserve source text and apply renter-oriented explanations.
- `tests/plain-language.test.mjs` — language and non-overclaiming regression tests.

## Public-record dates and DOB history

- `src/lib/date-format.mjs` normalizes agency date formats to `MM/DD/YYYY` and provides the same parsed date for newest-first sorting.
- `src/app/search/page.tsx` renders DOB complaints in one full-width card and DOB enforcement records in another; descriptions and relevant source fields remain inline.
- `tests/date-format.test.mjs`, `tests/nyc-dob.test.mjs`, and `tests/dob-presentation.test.mjs` cover formats, ordering, card grouping, and source details.

## New Jersey parcel and construction-permit search

- `src/lib/jurisdictions/new-jersey/records.mjs` performs a read-only NJGIN situs-address/municipality match and joins NJ DCA monthly construction permit/certificate records by exact MOD-IV municipality code, block, and lot.
- `src/lib/jurisdictions/new-jersey/records.d.mts` publishes the typed server result contract.
- `src/app/new-jersey-search/page.tsx` renders parcel matches, DCA permit/certificate history, source status, limits, and manual BHI/municipal-record links.
- `src/app/new-jersey-search/page.module.css` contains the mobile-responsive NJ result styles.
- `src/components/search-form.tsx` routes New Jersey searches to the dedicated route.
- `data/sources/new-jersey.json` and `src/lib/data-sources/catalog.ts` register the NJ data sources and distinguish integrated permits from manual-only BHI access.
- `tests/new-jersey-records.test.mjs` covers address parsing, source-field minimization, official join keys, source statuses, duplicates, and failure/no-match cases.
- `src/lib/jurisdictions/new-jersey/README.md` documents provenance, join logic, and source limitations. Complaints, municipal violations, and individual inspections are not yet integrated.

## Yonkers parcel lookup

- `src/lib/jurisdictions/yonkers/parcels.mjs` queries Westchester County GIS Yonkers Tax Parcels layer 483 with renter-relevant fields only.
- `src/lib/jurisdictions/yonkers/parcels.d.mts` provides TypeScript declarations for the read-only connector.
- `src/lib/jurisdictions/yonkers/README.md` documents source limitations, class translation, and official portal links.
- `src/app/search/page.tsx` displays parcel matches and official record links while disclosing that City complaints/violations are not integrated inline.
- `tests/yonkers-parcels.test.mjs` covers parsing, safe ArcGIS filters, field minimization, class translation, failures, and portal-only disclosures.

## Source and product documentation

- `docs/architecture/SOURCE_INVENTORY.md` records official sources, source semantics, access limits, connector locations, and verification states.
- `docs/architecture/INVARIANTS.md` records source provenance, jurisdiction boundaries, privacy protections, and non-overclaiming requirements.
- `docs/product/ROADMAP.md` sequences NYC improvements, Yonkers verification/source access, NJ parcel/permit validation, and municipality-level NJ condition-record expansion.
- `docs/README.md` indexes the current architecture and jurisdiction documentation.

## Type boundaries and delivery safety

- `src/app/search/page.tsx` keeps Yonkers parcel result typing separate from NYC HPD property rendering. HPD renderer rows are guarded by the HPD `buildingId` field.
- `tests/search-page-types.test.mjs` protects this boundary and the Yonkers connector return-type alias.
- `scripts/import_zip.py` rejects unsafe archive paths and workflow changes. The importer removes its uploaded ZIP after extraction; preserve `uploads/.gitkeep` and keep ZIP archives out of source deliveries.

## Large-history rendering and historical filters

- `src/components/history-pager.tsx` renders HPD violations, HPD complaints, and DOB rows in 25-record batches, preventing the prior hidden-`details` DOM expansion.
- `src/components/history-pager.module.css` provides the mobile-safe period selector and load-more control.
- `src/lib/history-window.mjs` and `.d.mts` implement the five-year default and 1/3/5/7/all options. Only older records explicitly marked closed/resolved are hidden in a recent view; unresolved, unknown-status, and undated records remain visible.
- `src/app/new-jersey-search/permit-pager.tsx` limits initial permit DOM rendering to 25 and exposes explicit load-more.
- This is client-render paging over a bounded source response, not server-side cursor pagination. NYC source caps (HPD up to 5,000 per relevant query; DOB per-source caps) remain a known limitation and are prominently disclosed.
- `tests/history-window.test.mjs`, `tests/search-page-types.test.mjs`, and `tests/new-jersey-records.test.mjs` protect the period rules, paging structure, parser, and exact municipality matching.
