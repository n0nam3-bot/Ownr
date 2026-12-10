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
- Keep the public search experience usable without authentication; do not add sign-in walls to basic public information.
- Ordinary update ZIPs must be delta-only and must exclude `.github/workflows/` and uploaded ZIPs.
- Run `npm test`, `npm run typecheck`, and `npm run build` when dependencies and network are available. Report unavailable checks honestly.
