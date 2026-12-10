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
├── tests/                            # Source catalog, NYC HPD/DOB connectors, ZIP path and design contract tests
├── src/
│   ├── app/                          # Next.js routes, pages, API endpoints, global CSS
│   ├── components/                   # Reusable Ownr UI components
│   └── lib/
│       ├── data-sources/              # Catalog types and access
│       ├── db/                        # Server-side Neon client
│       ├── jurisdictions/             # Region registry and jurisdiction policies
│       │   └── nyc/                   # HPD/DOB Socrata adapters, type declarations, and address normalizer
│       ├── search/                    # Cross-jurisdiction server search service/contract
│       ├── release.ts                 # Application release marker
│       └── entity-resolution/         # Explainable relationship matching (planned)
└── uploads/                           # ZIP-import inbox (not included as source data)
```

The GitHub import workflow is installed at `.github/workflows/import-zip.yml`; ordinary update ZIPs must not contain workflow changes.
