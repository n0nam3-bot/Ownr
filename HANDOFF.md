# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Current release:** `0.9.1-yonkers-search-type-fix`
**Current baseline commit:** `243a4963b00c27c013d9cbc163154899d016d797`
**Product rule:** Free, accountless renter research. Complaints and violations are the primary feature; ownership research remains deferred.

## Current state

- **NYC:** Live, read-only HPD housing-condition and DOB complaint/enforcement searches. HPD complaints remain distinct from formal violations. DOB complaints and DOB enforcement records remain in separate cards. Public dates use `MM/DD/YYYY`; records are newest first.
- **Yonkers:** Read-only Westchester County GIS Yonkers Tax Parcels layer 483 lookup and official City/assessment links. This verifies parcel information only. City complaints and violations are not integrated inline.
- **New Jersey:** Address autocomplete/discovery only. Condition-record connectors are not connected.
- Ownr remains free and does not require visitor accounts. Do not introduce owner, LLC, deed, portfolio, or monitoring features ahead of reliable renter-history coverage.

The Vercel build for baseline commit `243a496` compiled the Next.js bundle, then failed during TypeScript checking in `src/app/search/page.tsx`. The 0.9.1 delivery corrects the two Yonkers/NYC result-type issues identified in that log. The delivery has not yet been imported, and no successful Vercel build or production deployment is claimed.

## 0.9.1 TypeScript correction

- `YonkersParcelResult` now uses `Awaited<ReturnType<typeof searchYonkersParcelAddress>>`. The previous `Extract<..., { status: "partial" }>` evaluated to `never` because the connector declaration returns one object whose `status` property is a union of string literals.
- The search page keeps mixed jurisdiction result rows for the shared heading, then narrows the NYC-only renderer input using the HPD-specific `buildingId` field. Yonkers parcel rows are never passed to `PropertyResult`, which expects `NycHpdProperty`.
- Added regression tests for the Yonkers result alias, shared result heading, and HPD-only rendering boundary.
- Strict TypeScript remains enabled. No `any` workaround, `@ts-ignore`, compiler relaxation, source-data change, query change, or UI redesign was introduced.

## Immediate next steps

1. Upload the prepared delta ZIP into the repository's `uploads/` folder. The installed GitHub Actions importer validates/extracts the repository-relative files and commits them to `main`.
2. Confirm the import commit appears in GitHub Actions, then inspect the Vercel deployment triggered by that commit. Require both `npm run typecheck` and `npm run build` to pass before calling the release deployed.
3. Check `https://own-r.vercel.app/api/health` and run representative NYC and Yonkers searches. Verify the Yonkers parcel number, situs address, municipality, ZIP, class label, timeout/cache behavior, and source-unavailable/no-match handling.
4. Keep the Yonkers connector `in_progress` until a real query is confirmed from the deployed Vercel application. Do not describe parcel verification as building-condition history.

## Repository and owner workflow

- The current baseline is the `main` commit above, which is also the commit named in the supplied Vercel build log. The delivery is based on that source state; the full SHA is traceability metadata only, never an import gate.
- The owner works from a phone using GitHub's web UI. Deliver complete changed files in a **delta-only ZIP** with exact repository-relative paths and no wrapping folder. The owner uploads the ZIP to `uploads/`; do not ask the owner to edit code, use local Git, install tools, extract files, or use a GitHub extension.
- Do not include `.github/workflows/`, `.git/`, `node_modules/`, `.next/`, another ZIP, or files under `uploads/` in an ordinary delivery. Preserve the installed importer workflow and `uploads/.gitkeep`.
- GitHub Actions imports and commits the ZIP; it does not host the site. Vercel Git integration handles deployment from `main`.
- Always use the latest available `main` state. If Git transport is unavailable, use verified raw/commit source where possible and disclose checks that could not be run. Never ask for a repository ZIP.

## Active NYC renter-search sources

### HPD

- Buildings Subject to HPD Jurisdiction: `kj4p-ruqc` (monthly).
- Housing Maintenance Code Violations: `wvxf-dwi5` (daily).
- Housing Maintenance Code Complaints and Problems: `ygpa-z7cr` (daily).
- Search joins condition rows by HPD Building ID and falls back to direct address matching against the daily complaints and violations datasets when the monthly building index misses or is unavailable.
- Complaint problems are row-based. Count distinct complaint IDs separately from problem rows. Preserve original classes, status, dates, descriptions, and `RentImpairing` source flags. An open source status does not establish the present physical condition.
- Query caps are disclosed; a capped result is not a complete history.

### Department of Buildings

- DOB Complaints Received: `eabe-havv` (daily).
- Older DOB BIS civil penalties: `3h2n-5cm9` (weekdays).
- DOB NOW Safety Violations: `855j-jady` (daily).
- DOB ECB/OATH summonses: `6bgk-3dad` (weekdays).
- Complaints are reports, not proof that a condition was substantiated. Civil penalties, safety violations, and summonses are different record families and may overlap; do not sum raw rows as unique violations.
- ECB summonses may be matched only through an HPD-linked subject-building BIN. Respondent addresses identify cited parties and are not property addresses.

## Data-integrity and trust invariants

- Keep jurisdiction-specific source adapters and result models separate. Never pass one jurisdiction's record type to another jurisdiction's renderer.
- Never invent records, dates, statuses, property details, coverage, or a zero-history/safe conclusion. A missing, capped, stale, inaccessible, or unavailable source is disclosed as incomplete/unknown.
- Keep complaints/reports separate from agency-issued violations and enforcement. Preserve source wording, links, dates, statuses, and distinct source events.
- HPD Class A is non-hazardous, Class B hazardous, Class C immediately hazardous, and Class I an order/information notice. Explain Class C correction timing by condition; do not invent a universal deadline.
- A `RentImpairing` flag is an HPD source designation, not a current inspection or independent legal advice.
- Do not create safe/unsafe, pass/fail, landlord, or property scores.
- Yonkers GIS results exclude `OWNERNAME` and `OWNERADDRESS`. Translate only verified New York property class `411` to Apartments; unknown codes remain unknown. Property class is not unit count or safety status.
- Do not scrape or reverse-engineer CitySquared. The complaint intake form is for new complaints, not historical lookup.
- Do not query HPD registration/contact data for renter history. Ownership research is deferred.

## Technical limitations and next roadmap work

- HPD/DOB are live read-only Socrata lookups with ten-minute caching; raw source rows are not persisted in Neon. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.
- Address ranges, spelling variations, records without stable building identifiers/BINs, and agency datasets outside the active connectors may be missed.
- Production source freshness, complete address matching, and live Yonkers GIS behavior still require deployment verification. Mocked tests do not count as live verification.
- After the 0.9.1 build is verified, prioritize NYC address-range matching, pagination/completeness indicators, and live source validation; then evaluate officially supported Yonkers history access and New Jersey condition sources. Ownership research remains deferred.

## Delivery rules

- Every delivery is a fresh delta against the latest available `main`.
- Update this root `HANDOFF.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json` whenever application behavior changes. Update `PROJECT_MAP.md` when the test/source map changes; update `src/lib/release.ts` for behavior changes.
- Ordinary ZIPs contain full replacement files at repository-relative paths, not patch fragments. Do not include workflow files.
- Run the available focused tests and syntax/type checks. Clearly distinguish isolated checks from the full project typecheck/build and from live production verification.
