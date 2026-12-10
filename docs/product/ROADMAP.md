# Ownr Product Roadmap

## Phase 0 — Bootstrap and repository foundation
- [x] Confirm empty Ownr repository.
- [x] Establish product instructions, app shell, source catalog, schema, tests, and handoff records.
- [ ] Install the initial ZIP import workflow.
- [ ] Import bootstrap ZIP and verify the GitHub Actions commit.
- [ ] Connect Vercel and provision Neon; verify health endpoint and deployment.

## Phase 1 — NYC data foundation
- [ ] Review HPD dataset schemas and identifiers for Buildings, Multiple Dwelling Registrations, and Registration Contacts.
- [ ] Build repeatable HPD ingestion with raw-source preservation and import run telemetry.
- [ ] Normalize NYC borough/block/lot and property addresses.
- [ ] Build building profile and source-backed registration-contact roles.
- [ ] Integrate HPD complaints and violations with distinct record types and statuses.
- [ ] Add reconciliation tests and show source freshness.

## Phase 2 — NYC ownership and transaction records
- [ ] Review ACRIS API/data access terms and rate restrictions; obtain approved bulk access if required.
- [ ] Build a documented transaction-party timeline without claiming a deed party is always current owner.
- [ ] Link NYC Department of State business-entity records where legally and technically supported.
- [ ] Implement explainable entity/portfolio matching with human review for ambiguous links.

## Phase 3 — Yonkers
- [ ] Validate Yonkers parcel/property viewer access and reusable data methods.
- [ ] Ingest assessment roll/property inventory where permitted.
- [ ] Integrate Building Violations Registry, preserve its update/delay disclosures.
- [ ] Review Westchester Records Online access, registration, image fees, and permissible automation.

## Phase 4 — New Jersey
- [ ] Build parcel geometry/MOD-IV import from NJGIN using lawful data fields.
- [ ] Respect Daniel's Law owner-name redactions; never reconstruct protected fields from redacted downloads.
- [ ] Add county/municipal assessor pathways and coverage indicators.
- [ ] Integrate NJ entity records with relationship semantics and filing dates.
- [ ] Add selected DCA/municipal building records after source audit.

## Phase 5 — Research tools
- [ ] Property and entity relationship graph.
- [ ] Portfolio map and jurisdiction/municipality filters.
- [ ] Property history and condition timeline.
- [ ] Entity aliases and corporate filing history.
- [ ] Source freshness/quality indicators and shareable source-backed research pages.

## Phase 6 — User features and production hardening
- [ ] Optional accounts and saved portfolios.
- [ ] Change alerts after refresh reliability is demonstrated.
- [ ] Access controls, rate limiting, audit logs, privacy review, and abuse prevention.
- [ ] Accessibility, performance, mobile QA, backups, monitoring, and disaster recovery.

## Release policy

Do not mark a phase complete based on UI alone. Each data feature requires source access verification, integration tests, quality checks, freshness telemetry, and clear public limitations.
