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
├── data/sources/nyc-pluto.json       # NYC DCP PLUTO property-use source manifest
├── database/                         # Canonical PostgreSQL migrations and seeds
├── ingestion/                        # Source connectors, normalizers, scheduled jobs
├── docs/
│   ├── architecture/                 # Invariants, schema, source inventory, matching, property types
│   ├── operations/                   # Ingestion, hosting, quality, session and delivery logs
│   └── product/                      # Roadmap and decisions
├── scripts/import_zip.py             # ZIP path validation/extraction helper
├── tests/                            # Connector, UX-contract, importer and regression tests
├── src/
│   ├── app/                          # Next.js pages and API endpoints
│   │   └── api/
│   │       ├── address-suggestions/  # Server-side NJGIN + Photon suggestions proxy
│   │       ├── health/               # Release and coverage status
│   │       └── search/               # Read-only building-record search
│   ├── components/                   # Search form, autocomplete, navigation, source UI
│   └── lib/
│       ├── data-sources/             # Catalog types and access
│       ├── geocoding/                # Photon, NJGIN, and shared cross-jurisdiction subaddress normalization
│       ├── db/                       # Server-side Neon client
│       ├── jurisdictions/            # Region registry and jurisdiction policies
│       │   ├── nyc/                  # HPD/DOB adapters, PLUTO tax-lot context, plain-language explanations
│       │   ├── yonkers/              # County parcel lookup and source constraints
│       │   └── new-jersey/           # NJGIN parcels, DCA permit join, official source limits
│       ├── search/                   # Cross-jurisdiction server search service/contract
│       ├── date-format.mjs           # Shared public-record date parsing/formatting/sorting
│       ├── date-format.d.mts         # Date utility TypeScript declarations
│       ├── property-classification.mjs # NJ/NYS/NYC property-use code descriptions
│       ├── property-classification.d.mts # Typed declarations for classification helpers
│       ├── release.ts                # Application release marker
│       └── entity-resolution/        # Explainable relationship matching (planned)
└── uploads/                          # ZIP-import inbox (not included in source deliveries)
```
The installed GitHub import workflow is at `.github/workflows/import-zip.yml`. Ordinary update ZIPs must not contain workflow changes.

## Address discovery
- `src/app/api/address-suggestions/route.ts` — server-side NJGIN `NJ_Geocode` and Photon suggestion proxy, with strict jurisdiction filtering and independent provider failure handling.
- `src/lib/geocoding/photon.mjs` — Photon result normalization, region inference, and selected-region filtering.
- `src/lib/geocoding/subaddress-normalize.mjs` — shared apartment/unit/suite/room/floor normalization used before every jurisdiction search.
- `src/lib/geocoding/address-area-reset.mjs` and `.d.mts` — pure area-selector transition rule; clearing an address resets to automatic detection, while partial edits preserve a manual area.
- `src/lib/search/service.ts` — final shared normalization boundary before NYC HPD/DOB and Yonkers source queries.
- `src/lib/geocoding/new-jersey-address.mjs` — NJ suggestion normalization and exact current-query match checks; its legacy unit helper names wrap the shared normalizer.
- `src/lib/geocoding/new-jersey-address.d.mts` — shared TypeScript declarations for NJ address helpers.
- `src/components/search-form.tsx` — debounced, keyboard-accessible typeahead, NJ auto-routing, parent-building query handling, submit lock, and automatic-area reset after clearing an address.
- `tests/search-form-area-reset.test.mjs` — regression tests for clearing, replacement typing, partial edits, and autocomplete-selected text.
- `tests/subaddress-normalize.test.mjs` — NYC, Yonkers, and NJ unit/floor normalization fixtures.
- `tests/new-jersey-address.test.mjs` — NJ municipality integrity and geocoder suggestion normalization.
- `tests/address-suggestions.test.mjs` — NYC/Yonkers/New Jersey fixture normalization and filtering.
- `docs/architecture/NEW_JERSEY_GEOCODING.md` — source, matching, fallback, and unit-level boundaries.
- `docs/architecture/SUBADDRESS_NORMALIZATION.md` — cross-jurisdiction parent-building query behavior.

## Plain-language records
- `src/lib/jurisdictions/nyc/plain-language.mjs` — documented explanations for HPD classes, complaints, status descriptions, rent-impairing flags, and common DOB record types.
- `src/app/search/page.tsx` — record rows preserve source text and apply renter-oriented explanations.
- `tests/plain-language.test.mjs` — language and non-overclaiming regression tests.

## Public-record dates and DOB history
- `src/lib/date-format.mjs` normalizes agency date formats to `MM/DD/YYYY` and provides the same parsed date for newest-first sorting.
- `src/app/search/page.tsx` renders DOB complaints in one full-width card and DOB enforcement records in another; descriptions and relevant source fields remain inline.
- `tests/date-format.test.mjs`, `tests/nyc-dob.test.mjs`, and `tests/dob-presentation.test.mjs` cover formats, ordering, card grouping, and source details.

## New Jersey parcel and construction-permit search
- `src/lib/jurisdictions/new-jersey/records.mjs` performs read-only NJGIN situs-address/municipality matching and joins NJ DCA monthly construction permit/certificate records by exact MOD-IV municipality code, block, and lot.
- `src/lib/jurisdictions/new-jersey/records.d.mts` publishes the typed server result contract.
- `src/app/new-jersey-search/page.tsx` renders parcel matches, DCA permit/certificate history, source status, manual DCA routes, a property-aware OPRA draft, and municipality-matched local-source access.
- `data/sources/nj-municipal-registry.json` is the pilot municipal source registry. The current verified entry is Jersey City; its links are manual only and not included in automated result counts.
- `src/lib/jurisdictions/new-jersey/municipal-registry.mjs` and `.d.mts` normalize official municipality names and resolve source entries only from NJGIN-matched parcel municipality values.
- `tests/nj-municipal-registry.test.mjs` protects strict municipality matching, alias handling, no-match behavior, manual-source status, and the SeeClickFix automation gate.
- `docs/architecture/NJ_MUNICIPAL_SOURCE_REGISTRY.md` records Jersey City source scope, SeeClickFix licence/terms limitations, and criteria for adding verified municipalities or enabling automation.
- `src/app/new-jersey-search/page.module.css` contains the mobile-responsive NJ result styles.
- `src/components/search-form.tsx` normalizes subaddresses globally before region inference, suggestions, and final routing; valid NJ address matches route to the dedicated page.
- `data/sources/new-jersey.json` catalogs NJ permits plus manual-only BHI, Fire Safety, Elevator Safety, and municipal property-condition files; only queried sources appear in automated source counts.
- `tests/new-jersey-records.test.mjs` covers address parsing, source-field minimization, official join keys, source statuses, duplicates, and failure/no-match cases.
- `src/lib/jurisdictions/new-jersey/opra-request.mjs` / `.d.mts` create a property-specific OPRA draft without submitting it.
- `docs/architecture/NEW_JERSEY_CONDITION_RECORDS.md` documents source scope, municipal file rules, manual access, and the automation gate.
- `tests/nj-opra-request.test.mjs` covers address/parcel population, requested record categories, safe no-parcel fallback, and input sanitization.
- `tests/nj-condition-source-catalog.test.mjs` protects manual/catalogued source states and DCA/municipal scope boundaries.
- `tests/nj-condition-page.test.mjs` protects official manual portal links, the editable OPRA draft, and separation from automated search status/counts.
- NJ complaints, municipal violations, and inspection reports are not yet automatically integrated.

## Search service type safety
- `src/lib/search/service.ts` safely handles optional HPD/DOB `limitations` metadata and narrows the HPD success/invalid-query union before reading success-only fields. Invalid queries preserve their own response shape.
- The 0.14.0 base delivery recorded 78 passing regression tests. The 0.15.0 delivery workspace reran only its available test files; the complete combined suite must be rerun after import, and Vercel must run full project `typecheck` and production build.

## NYC source-side history pagination
- `src/lib/search/socrata-paging.mjs` applies 25-row newest-first initial/source-page requests, per-building HPD fan-out, stable source ordering, separate aggregate totals, the 50,000-row offset boundary, and per-source availability checks.
- `src/lib/search/history-pagination.mjs` re-runs validated address/BIN matching and maps a single requested history source page into the existing history-card record shape.
- `src/app/api/search/history-page/route.ts` validates page source, query, offset, and optional HPD Building ID before requesting records server-side.
- `src/components/history-pager.tsx` holds only loaded rows, fetches additional records after an explicit visitor action, and renders at most 25 visible records at once.
- `src/lib/jurisdictions/nyc/hpd.d.mts` and `dob.d.mts` describe the existing JS connector contracts used by the typed search service and page endpoint.
- `tests/socrata-paging.test.mjs` covers initial limits, stable ordering, source selection, HPD building scoping, DOB enforcement datasets, aggregate totals, and safety boundaries.
- `docs/architecture/NYC_HISTORY_PAGINATION.md` records query semantics, limits, and remaining verification requirements.

## Yonkers parcel lookup
- `src/lib/jurisdictions/yonkers/parcels.mjs` queries Westchester County GIS Yonkers Tax Parcels layer 483 with renter-relevant fields only.
- `src/lib/jurisdictions/yonkers/parcels.d.mts` provides TypeScript declarations for the read-only connector.
- `src/lib/jurisdictions/yonkers/README.md` documents source limitations, class translation, and official portal links.
- `src/app/search/page.tsx` displays parcel matches and official record links while disclosing that City complaints/violations are not integrated inline.
- `tests/yonkers-parcels.test.mjs` covers parsing, safe ArcGIS filters, field minimization, class translation, failures, and portal-only disclosures.

## NYC DOB permit and Certificate of Occupancy history (0.15.0)
- `src/lib/jurisdictions/nyc/dob-property-records.mjs` queries four separate read-only NYC DOB source datasets, 25 newest rows per source, and independent aggregate counts.
- `src/lib/jurisdictions/nyc/dob-property-records.d.mts` provides typed result, record, and source-status contracts.
- `src/lib/search/service.ts` merges property-record source statuses and caveats into the NYC search result while preserving distinct HPD/DOB complaints/enforcement families.
- `src/app/search/page.tsx` renders separate construction-permit and Certificate of Occupancy cards with per-source counts and official links.
- `data/sources/nyc-dob-property-records.json` records dataset IDs, field/matching restrictions, excluded coverage, and interpretation limits.
- `docs/architecture/NYC_DOB_PROPERTY_RECORDS.md` documents source fields, filters, and limitations; `tests/nyc-dob-property-records.test.mjs` covers matching, source status, counts, timeouts, rate-limits, and field minimization.
- The current DOB NOW C/O source is queried only by a verified seven-digit BIN. Its house/street/ZIP fields refer to a filer/owner address and must not be used for subject-property matching. BIN seeds come only from HPD matched-building records or this connector's own exact address-matched permit/legacy-C/O rows—not DOB complaint/enforcement/OATH respondent records.
- The connector runs for valid borough-qualified NYC addresses even if HPD has no matched housing profile; the independent DOB permit and legacy-C/O address sources can therefore provide supporting history for houses and commercial premises where matched.
- DOB NOW approved permits excludes Electrical, Elevator, and LAA permit datasets. Permit/C/O records are not a comprehensive inspection history or condition verdict.

## Source and product documentation
- `docs/architecture/SOURCE_INVENTORY.md` records official sources, source semantics, access limits, connector locations, and verification states.
- `docs/architecture/NEW_JERSEY_CONDITION_RECORDS.md` records verified DCA manual sources, OPRA request helper semantics, and future NJ connector criteria.
- `docs/architecture/NJ_MUNICIPAL_SOURCE_REGISTRY.md` documents the municipality registry, Jersey City pilot, manual/automated distinction, and provider permission gate.
- `docs/architecture/INVARIANTS.md` records source provenance, jurisdiction boundaries, privacy protections, and non-overclaiming requirements.
- `docs/product/ROADMAP.md` sequences NYC improvements, Yonkers verification/source access, NJ parcel/permit validation, address discovery, and municipality-level NJ condition-record expansion.
- `docs/README.md` indexes the current architecture and jurisdiction documentation.

## Type boundaries and delivery safety
- `src/app/search/page.tsx` keeps Yonkers parcel result typing separate from NYC HPD property rendering. HPD renderer rows are guarded by the HPD `buildingId` field.
- `tests/search-page-types.test.mjs` protects this boundary and the Yonkers connector return-type alias.
- `scripts/import_zip.py` rejects unsafe archive paths and workflow changes. The importer removes its uploaded ZIP after extraction; preserve `uploads/.gitkeep` and keep ZIP archives out of source deliveries.

## Property-type and premises coverage
- `src/lib/property-classification.mjs` and `.d.mts` translate verified NJ MOD-IV, NYS assessment, and NYC PLUTO land-use codes without inferring occupancy, tenant identity, ownership, condition, or safety.
- `src/lib/jurisdictions/nyc/pluto.mjs` and `pluto.d.mts` retrieve selected NYC DCP PLUTO tax-lot fields for the searched NYC address; borough or five-digit ZIP is required to avoid ambiguous citywide matching.
- `src/app/search/page.tsx` displays NYC property-use context beside separate HPD/DOB condition history and uses NYS class descriptions for Yonkers parcel results.
- `src/app/new-jersey-search/page.tsx` uses the shared NJ MOD-IV class descriptions for residential, apartment, commercial, industrial, and other mapped parcel classes.
- `data/sources/nyc-pluto.json` and `docs/architecture/PROPERTY_TYPE_COVERAGE.md` record source semantics, property types, and limits.
- `tests/nyc-pluto.test.mjs` and `tests/property-classification.test.mjs` protect query scope, no-owner-field selection, ambiguity handling, and supported class mappings.
