# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Branch:** `main`
**Current release:** `0.4.1-renter-hpd-rent-impairing`
**Product rule:** Free public housing-history search; complaints and violations are the main feature.

## Current owner-confirmed repository state

- The owner confirmed that only the corrected bootstrap `r1` archive was imported successfully. The earlier failed archive had already been deleted and was not imported.
- The repository contains the bootstrap application and the `0.4.0` NYC HPD renter-search preview as the current starting source tree for this update.
- The owner explicitly rejected treating a prior SHA as an update gate. Each development update must start from the latest available `main`; SHA is historical metadata only. It must never block a new delta, force rollback, or require reuse of an older ZIP.
- A sandbox Git clone was not available in this session. The latest project files were inspected using public raw GitHub source; the exact current `main` commit SHA could not be independently resolved. Do not claim an exact base SHA for this delivery.
- The installed `.github/workflows/import-zip.yml` must remain untouched and excluded from ordinary update ZIPs. Ordinary deltas are uploaded to `uploads/`.

## Product priority and access policy

Ownr is for renters deciding whether to move into a building. The core visitor experience must remain free: no account, subscription, paid report, billing, or paywall for basic public building records. Do not introduce paid data vendors or paid API dependencies without explicit approval. Hosting and public-source rate limits remain operational constraints, not visitor charges.

The main feature is address-based housing history:
1. HPD complaints and reported housing problems.
2. HPD housing-code violations, open/closed status, class, inspection dates, and descriptions.
3. Separate counts for complaint IDs and individual reported-problem rows.
4. Open Class B hazardous and Class C immediately hazardous violation counts.
5. HPD `RentImpairing` source flag where available, with explanatory caveat.
6. Source status, query caps, refresh limitations, and direct government-source links.

Ownership, registration contacts, LLC networks, deeds, portfolio research, maps, and monitoring are later phases. The primary renter search must not spend requests on registration/contact datasets. Do not create a pass/fail or safe/unsafe property score.

## Current implementation in this update

- The NYC connector uses three live read-only NYC Open Data resources: Buildings Subject to HPD Jurisdiction (`kj4p-ruqc`, monthly), Housing Maintenance Code Violations (`wvxf-dwi5`, daily), and Housing Maintenance Code Complaints and Problems (`ygpa-z7cr`, daily).
- The broader building index includes buildings HPD has required to register, litigated, received a complaint about, initiated specified emergency work for, or included in AEP. It is not a directory of every NYC building.
- The connector joins condition rows by publisher Building ID. If the monthly index has no address match, it queries violations and complaint problems directly by address and uses returned Building IDs to form a limited result.
- Condition queries are capped at 5,000 rows per dataset per building/address response. Reaching the cap is disclosed and may mean more source records exist. The UI expands all rows returned up to the cap.
- Repeated server-side source requests are cached for ten minutes. An NYC Open Data app token is optional and must remain server-only.
- Complaints are reports, not verified violations. A complaint may contain multiple problem rows. An open violation is active on HPD's record but is not proof that the physical condition persists today.
- Yonkers and New Jersey appear in the product roadmap and official source catalog but do not yet have live Ownr search connectors.
- No Neon data persistence or bulk historical ingestion is implemented.

## Verification for this delivery

- Node test suite: see `docs/operations/LAST_DELIVERY.json` for the exact result.
- Python ZIP importer tests: see the delivery manifest.
- TypeScript/TSX syntax parse: syntax-only, not a full typecheck.
- `npm run typecheck` and production build must be reported as blocked if dependencies are unavailable; do not mark either passed on the basis of syntax transpilation.
- Mocked connector tests do not verify real Vercel-to-Socrata runtime requests. Live source queries and data freshness must be verified after import/deployment.
- Neon migration, Vercel deployment, GitHub import for this update, and live visitor flow remain unverified until the owner imports the ZIP and deployment evidence is available.

## Next engineering priority

1. Import this update, then verify the actual GitHub commit and Vercel build independently.
2. Test the public search against representative real NYC addresses and validate each source response. Fix address normalization and source behavior found by live tests.
3. Add New York City DOB/ECB condition data where official access, field semantics, and date/status meaning can be verified, so renters are not limited to HPD history.
4. Improve address-range matching, full history pagination, and source freshness display.
5. After NYC renter history is dependable, implement Yonkers and then New Jersey building/housing enforcement search.
6. Only after housing-history coverage is reliable should ownership/entity research begin.

## Delivery workflow rules

- Every update is a fresh delta against the latest available `main`. SHA is traceability metadata only; it is never an import gate. If exact SHA cannot be resolved, record that honestly and continue from the best verified public source snapshot available.
- Do not ask the owner to upload a repository ZIP or old delivery ZIP.
- Ordinary ZIPs contain complete changed/new files at exact repository-relative paths and are uploaded to `uploads/`. Do not include workflow files.
- Always update this `HANDOFF.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json`, plus affected docs. Update `PROJECT_MAP.md` when structure changes.
- Preserve the ZIP importer and `uploads/.gitkeep`. Use `OWNR_DELETE.txt` only for approved deletions.
- Owner works through GitHub's phone/web interface; instructions must be short and require no local tools.
