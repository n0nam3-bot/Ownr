# Agent Instructions — Ownr

- `MASTER_PROMPT.md` defines product scope and continuity requirements.
- `HANDOFF.md` and `docs/operations/LAST_DELIVERY.json` define the current verified state.
- Do not claim a source is integrated because it appears in the source catalog. `catalogued` means documented only.
- Never fabricate property or owner search results. A connector must be implemented and tested before its results may be shown.
- Keep jurisdiction-specific source logic separate; normalize only after preserving raw source metadata.
- Every property/entity link needs a source record, role, evidence class, dates, and human-readable explanation.
- Complaints are not verified violations. Agent/registered-contact matches are not ownership proof.
- Respect Daniel's Law redactions and source restrictions, including ACRIS automated-access restrictions.
- Keep all secrets in server-side environment variables. Never put database credentials in `NEXT_PUBLIC_*` variables.
- Keep the public search experience free and usable without authentication; do not add sign-in walls, subscriptions, paid reports, or paywalls to basic public information.
- The renter-search path queries NYC HPD complaints/violations and supplemental NYC DOB complaints/enforcement records. Preserve each agency's record meanings and statuses. ECB summonses must be matched only through a verified subject-building BIN; never use respondent addresses as building addresses. Defer registrations, owner contacts, LLC/entity research, and portfolios until housing-history coverage is dependable.
- Ordinary update ZIPs must be delta-only and must exclude `.github/workflows/` and uploaded ZIPs.
- Run `npm test`, `npm run typecheck`, and `npm run build` when dependencies and network are available. Report unavailable checks honestly.

- Read and follow `DESIGN.md` before changing user-facing UI. Keep the municipal record-desk identity and preserve search functionality, routes, fields, evidence labels, and source links.
