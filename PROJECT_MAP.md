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
├── data/sources/catalog.json         # Official source catalog; catalogued != ingested
├── database/
│   ├── migrations/                   # Canonical PostgreSQL schema
│   └── seeds/                        # Source catalog seed data
├── ingestion/                        # Source connectors, normalizers, scheduled jobs
├── OWNR_DELETE.txt.example           # Example deletion manifest (not active)
├── docs/
│   ├── architecture/                 # Invariants, schema, source inventory, matching
│   ├── operations/                   # Ingestion, hosting, quality, session and delivery logs
│   └── product/                      # Roadmap and decisions
├── scripts/import_zip.py             # ZIP path validation/extraction helper
├── tests/                            # Geocoder, source catalog, NYC HPD/DOB, importer and design-contract tests
├── src/
│   ├── app/                          # Next.js pages and API endpoints
│   │   └── api/
│   │       ├── address-suggestions/  # Server-side Photon address autocomplete proxy
│   │       ├── health/               # Release and coverage status
│   │       └── search/               # Read-only building-record search
│   ├── components/                   # Search form, autocomplete, navigation, source UI
│   └── lib/
│       ├── data-sources/              # Catalog types and access
│       ├── geocoding/                 # Photon/OpenStreetMap suggestion normalization and borough labeling
│       ├── db/                        # Server-side Neon client
│       ├── jurisdictions/             # Region registry and jurisdiction policies
│       │   └── nyc/                   # HPD/DOB adapters, address normalization, and plain-language record explanations
│       ├── search/                    # Cross-jurisdiction server search service/contract
│       ├── date-format.mjs             # Shared public-record date parsing/formatting/sorting
│       ├── date-format.d.mts           # Date utility TypeScript declarations
│       ├── release.ts                 # Application release marker
│       └── entity-resolution/         # Explainable relationship matching (planned)
└── uploads/                           # ZIP-import inbox (not included as source data)
```

The GitHub import workflow is installed at `.github/workflows/import-zip.yml`; ordinary update ZIPs must not contain workflow changes.

### Address discovery
- `src/app/api/address-suggestions/route.ts` — server-side Photon proxy, with jurisdiction filtering.
- `src/lib/geocoding/photon.mjs` — Photon result normalization, region inference, and selected-region filtering.
- `src/components/search-form.tsx` — debounced, keyboard-accessible typeahead and submit loading lock.
- `tests/address-suggestions.test.mjs` — NYC/Yonkers/NJ fixture normalization and filtering.

### Plain-language records
- `src/lib/jurisdictions/nyc/plain-language.mjs` — documented translations for HPD classes, complaints, status descriptions, rent-impairing flags, and common DOB record types.
- `src/app/search/page.tsx` — shared record-row components apply these translations to visible and expanded records; original agency wording is preserved in details.
- `tests/plain-language.test.mjs` — language and non-overclaiming regression tests.

### Public record dates and DOB history
- `src/lib/date-format.mjs` normalizes agency date formats to `MM/DD/YYYY` and provides the same parsed date for newest-first sorting.
- `src/app/search/page.tsx` renders DOB complaints in one full-width card and all DOB enforcement records in a second full-width card; source descriptions and record details remain visible inline.
- `tests/date-format.test.mjs`, `tests/nyc-dob.test.mjs`, and `tests/dob-presentation.test.mjs` cover format variants, ordering, card grouping, and inline source information.


### Yonkers parcel lookup
- `src/lib/jurisdictions/yonkers/parcels.mjs` — normalizes Yonkers street addresses and queries Westchester County GIS Yonkers Tax Parcels layer 483. Requests only renter-relevant parcel fields; owner-name/address fields are excluded.
- `src/lib/jurisdictions/yonkers/parcels.d.mts` — TypeScript declarations for the read-only parcel connector.
- `src/lib/jurisdictions/yonkers/README.md` — source limitations, safe integration rules, class translation, and official portal links.
- `src/app/search/page.tsx` — displays verified parcel matches, supported class labels, CitySquared/registry links, assessment viewer, and complaint intake; clearly states that City complaint/violation history is not yet integrated.
- `tests/yonkers-parcels.test.mjs` — address parsing, safe ArcGIS filters, field minimization, class translation, empty/failure responses, and coverage disclosures.
