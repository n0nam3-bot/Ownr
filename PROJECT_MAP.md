# Ownr Project Map

## Root continuity and product files
- `HANDOFF.md` — verified current state, data-integrity rules, release status, and next task.
- `MASTER_PROMPT.md` — product mission, operating rules, and owner workflow.
- `AGENTS.md` — repository-specific execution rules.
- `PROJECT_BIBLE.md` — durable product principles and decisions.
- `README.md` — overview, stack, local development, and checks.
- `DESIGN.md` — visual design contract.
- `package.json` — package version and application scripts.
- `src/lib/release.ts` — application release marker.

## Source inventory and documentation
- `data/sources/catalog.json` — shared official source catalogue.
- `data/sources/new-jersey.json` — NJ source scope, access method, and limitations; catalogue status does not imply ingestion.
- `data/sources/nj-municipal-registry.json` — exact-NJGIN-municipality manual source registry for Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, and Fort Lee; Newark includes manual links to the City Non-Compliant Landlord List summary and a public address/name lookup for Retail Food Establishment inspection reports. Seven-town manual pilot, not statewide coverage.
- `docs/architecture/SOURCE_INVENTORY.md` — jurisdiction source inventory and implementation status.
- `docs/architecture/NJ_MUNICIPAL_SOURCE_REGISTRY.md` — local New Jersey portals, OPRA routes, matching rules, and automation restrictions.
- `docs/architecture/NJ_MUNICIPAL_OPEN_DATA_AUDIT.md` — Jersey City Opendatasoft dataset/API audit, Hillsborough source inventory, and EPA/NJDEP automation boundaries.
- `docs/architecture/NJDEP_ENVIRONMENTAL_SOURCE_ACCESS.md` — NJDEP environmental report categories and future automation gate.
- `docs/architecture/NEW_JERSEY_CONDITION_RECORDS.md` — DCA scope, municipal property files, and NJ condition-history boundaries.
- `docs/product/ROADMAP.md` — sequenced product priorities.
- `docs/operations/LAST_DELIVERY.json` — current delta and verification evidence.

## Application structure
- `src/app/` — Next.js pages and API routes.
- `src/app/api/address-suggestions/` — server-side NJGIN and Photon suggestion proxy.
- `src/app/api/health/` — release and coverage status.
- `src/app/api/search/` — read-only building-record search endpoints.
- `src/app/new-jersey-search/` — NJ results page, permit pagination UI, and mobile-responsive CSS module.
- `src/components/` — shared search form, autocomplete, navigation, source UI, and history controls.
- `src/lib/jurisdictions/nyc/` — HPD/DOB adapters, PLUTO tax-lot context, and plain-language explanations.
- `src/lib/jurisdictions/yonkers/` — Westchester parcel lookup and City-source constraints.
- `src/lib/jurisdictions/new-jersey/records.mjs` — NJGIN situs/municipality matching and NJ DCA tax-lot permit join.
- `src/lib/jurisdictions/new-jersey/municipal-registry.mjs` — exact normalized municipality-name resolver; never fuzzy-matches a search string.
- `src/lib/jurisdictions/new-jersey/opra-request.mjs` — editable property-specific OPRA draft; never submits requests.
- `src/lib/geocoding/` — address suggestions, region inference, and shared subaddress normalization.
- `src/lib/search/` — cross-jurisdiction search contracts and source-side history pagination.

## Tests and operations
- `tests/` — connector, matching, source-state, UX, importer, and regression tests.
- `scripts/import_zip.py` — ZIP path validation and extraction helper.
- `uploads/` — importer inbox; never included in ordinary delivery ZIPs.
- `.github/workflows/import-zip.yml` — installed ZIP importer workflow; do not include workflow files in ordinary update ZIPs.

## New Jersey source semantics
NJGIN municipality links are rendered only from returned parcel municipality values. The seven-town municipal registry is manual-only; links do not count as automated queries. Jersey City has one ODC-BY open-data zoning driveway/carport dataset with a documented API, but Ownr has not integrated it. NJ DCA permits are joined only by exact Treasury/MOD-IV municipality code, block, and lot. NJDEP/EPA environmental records must not be treated as municipal building-code history or attached to parcels by proximity.
