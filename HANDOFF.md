# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Branch:** `main`
**Starting commit for this delivery (traceability only):** `9a6a855e6246234f5ebca450f6734ce1563d0b50`
**Current stage:** Bootstrap is imported. NYC HPD address-search preview is implemented in the current development package; deployed verification is pending.

## Repository continuity

- The first ZIP import completed successfully and committed the extracted project to `main` at `9a6a855e6246234f5ebca450f6734ce1563d0b50`.
- The import commit removed `Ownr-bootstrap-2026-12-10.zip`; the repository-root bootstrap archive is no longer present.
- `.github/workflows/import-zip.yml` was installed separately before the bootstrap import and is present in the repository. It is intentionally excluded from ordinary update ZIPs.
- GitHub Actions shows the first push-triggered import succeeded. A later manual dispatch failed because no ZIP was waiting in the inbox; it did not undo or invalidate the successful first import.
- Sandbox Git transport could not resolve `github.com`. Repository continuity was checked using the public `main` commit page, its full commit patch, and raw files. Do not ask the owner for a repository ZIP.
- The current delta package has not been pushed. The starting commit above is recorded only for traceability; it is not an import lock, rollback requirement, or restriction on future work. After this update is imported, every subsequent development session must inspect the latest `main` and prepare a fresh update from that current state.

## Implemented application state

- Ownr Next.js App Router foundation, responsive mobile-first pages, region/source catalog, source rules, and initial PostgreSQL schema.
- NYC HPD read-only address lookup across Multiple Dwelling Registrations (`tesw-yqqr`), Registration Contacts (`feu5-w2e2`), Housing Maintenance Code Violations (`wvxf-dwi5`), and Housing Maintenance Code Complaints and Problems (`ygpa-z7cr`).
- Address normalization supports common borough labels, ZIP codes, unit stripping, common street-suffix variants, and hyphenated house numbers.
- HPD joins use publisher identifiers (`registrationid` and `buildingid`). The latest processed registration is displayed with its source expiry date when supplied.
- Result UI separates HPD-listed owner roles from other HPD contacts, violations from complaints, and retrieved/unavailable/not-queried source states. Compact source type codes such as `CorporateOwner`, `IndividualOwner`, and `JointOwner` are normalized to readable role labels; agents and administrative contacts remain separate.
- Violation and complaint counts represent only rows returned under query caps, not lifetime totals. An open violation is active on HPD's records and does not prove the physical condition remains uncorrected.
- NYC results are live read-only requests; there is no bulk ingestion, raw-record persistence, Neon write, complete owner/LLC search, or cross-property portfolio index.
- Yonkers and New Jersey remain catalogued with official source links; their live search connectors are not implemented.

## Data and legal limitations

- HPD registration is required for certain residential rental buildings; it is not a universal NYC property-title register. A missing HPD registration match is not proof that a property has no public record or owner.
- HPD-listed `Individual Owner`, `Corporate Owner`, and `Joint Owner` contacts are shown only as HPD registration roles, not as independently verified deed owners or beneficial owners. HPD source values may be compact codes (for example `CorporateOwner`); Ownr normalizes them for display.
- Complaints are public reports of conditions, not verified violations. HPD violation classes and source status are preserved separately; Class I records can be administrative.
- An HPD registration whose expiration date has passed is not current according to HPD's published data dictionary. The expiry date is a registration fact, not a deed/title conclusion.
- Respect New Jersey Daniel's Law redactions and NYC ACRIS access restrictions. Do not reconstruct legally redacted owner fields or bypass high-volume access limits.

## Verification status at this handoff

- Node tests: 10/10 passed.
- Python ZIP-importer tests: 6/6 passed.
- TypeScript/TSX syntax transpilation: 19 application files passed syntax parsing; this is not a full typecheck. The NYC connector unit suite includes source-style compact owner-contact codes.
- `npm run typecheck`: attempted but could not complete because project dependencies are not installed in the sandbox (`next`, React, Lucide, Neon, and their types are missing).
- `npm run build`: attempted but unavailable because the Next.js binary is not installed.
- External Socrata endpoint calls were not verified from the deployed application. Search results are not yet validated through Vercel.
- No Neon database has been provisioned or migrated in this session.
- Vercel deployment, `/api/health`, and public live application status remain unverified.
- The source remains `in_progress`; do not mark it `connected` until deployed live queries and data freshness are verified.

## Next engineering priority

1. Deploy the current application through Vercel and verify representative live queries against all four HPD datasets, including request status and source fields.
2. Add a documented, idempotent HPD ingestion process with immutable raw source records, source hashes, import-run telemetry, and freshness metadata; only then build owner/LLC portfolio search across properties.
3. Review ACRIS access limits and transaction-role semantics before adding NYC deed/mortgage history.
4. Build the Yonkers connector, then expand New Jersey parcel, assessor, and municipal data while respecting redactions and local source limitations.

## Owner workflow

For this ordinary update, upload the delta-only ZIP into the existing repository's `uploads/` directory. The installed workflow should validate/extract and commit it. Do not upload workflow files or a full repository archive. After the workflow run, verify the resulting commit and file manifest before starting another task.
