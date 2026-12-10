# Ownr Handoff

**Product:** Ownr  
**Repository:** https://github.com/n0nam3-bot/Ownr  
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git  
**Branch:** `main`  
**Current stage:** Initial bootstrap prepared; repository was confirmed empty before bootstrap creation.

## Verified starting state

- GitHub repository page showed: "This repository is empty."
- `git ls-remote` from the development sandbox could not resolve `github.com`; no base SHA was available.
- The initial project is therefore a bootstrap package, not a delta against an existing commit.
- No changes have been pushed to GitHub by this handoff.
- Bootstrap ZIP is prepared as a repository-root archive; the importer workflow is delivered separately.

## Implemented in bootstrap

- Ownr-branded Next.js App Router foundation.
- Responsive landing page and search form.
- Region coverage cards for NYC, Yonkers, and New Jersey.
- Source catalog page with per-source access, refresh, and limitation notes.
- Search route that explicitly reports connectors are not live; no sample property records are shown.
- Health endpoint and search-not-connected API response.
- Initial canonical PostgreSQL schema migration.
- 11 official sources catalogued (all marked catalogued, none ingested).
- Source catalog integrity tests and ZIP import tooling.
- Project instructions, data rules, source inventory, roadmap, and delivery records.

## Not implemented yet

- No source connectors or ingested property records.
- No live address geocoder or autocomplete.
- No ownership/entity-resolution pipeline.
- No map rendering or property portfolio map.
- No authentication, saved searches, monitoring, or alerts.
- No Neon database has been provisioned or migrated.
- No Vercel project or live deployment has been configured or verified.

## Checks completed locally

- Node.js source catalog tests: 4/4 passed.
- Python ZIP importer tests: 6/6 passed, including path traversal and archive extraction checks.
- TypeScript/TSX syntax transpilation: 18 files parsed without syntax errors.
- GitHub Actions YAML: parsed successfully.
- Full dependency installation timed out; Next typecheck and production build remain unverified.

## First owner action

Because the repository is empty, first install `.github/workflows/import-zip.yml` through GitHub's **Add file → Create new file** interface. The workflow is supplied separately from the bootstrap ZIP so it can trigger the first import. After it is installed, upload the bootstrap ZIP to the repository root (not `uploads/`); the workflow will extract safe repository paths, create the `uploads/` inbox from the archive, and remove the uploaded ZIP.

## Next engineering priority

Implement and test the NYC HPD connector first, beginning with HPD multiple-dwelling building files, registration files, and registration contacts. Add raw-record preservation, address/BBL normalization, import run telemetry, and traceable property/entity links before adding ACRIS or expanding into NJ and Yonkers ingestion.
