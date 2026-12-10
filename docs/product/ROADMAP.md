# Ownr Product Roadmap

## Phase 0 — Bootstrap and repository foundation
- [x] Confirm the Ownr repository and establish the initial project instructions, application shell, source catalog, schema, tests, and handoff records.
- [x] Install the ZIP import workflow separately.
- [x] Import the bootstrap ZIP and verify the successful GitHub Actions commit and ZIP cleanup.
- [ ] Connect Vercel and provision Neon; verify the deployment, health endpoint, and database connection.

## Phase 1 — NYC HPD address-search preview
- [x] Review the published HPD Multiple Dwelling Registrations and Registration Contacts schemas and identifiers.
- [x] Review the published HPD Housing Maintenance Code Violations and Complaints/Problems datasets, keys, and update cadence.
- [x] Implement address parsing, borough/ZIP filters, and exact house-number/street-name matching.
- [x] Implement read-only Socrata lookups and identifier joins through `registrationid` and `buildingid`.
- [x] Display latest processed registration, expiry date, HPD contact roles, violations, complaint problems, source links, and retrieval status.
- [x] Keep complaints separate from violations and prevent unavailable/not-queried sources from being displayed as zero records.
- [x] Add mocked connector tests for joins, registration selection, no-match behavior, and partial-source failure.
- [ ] Deploy and verify live requests against all four HPD datasets; record response freshness and production results before marking the source connected.
- [ ] Implement repeatable bulk ingestion with raw-source preservation, hashes, idempotency, and import-run telemetry.
- [ ] Persist HPD building, registration, contact, violation, and complaint records into the canonical schema.
- [ ] Add address normalization/reconciliation for range addresses and authoritative parcel identifiers.

## Phase 2 — NYC ownership and transaction records
- [ ] Review ACRIS API/data access terms and rate restrictions; obtain approved bulk access if required.
- [ ] Build a documented deed/mortgage transaction-party timeline without claiming a deed party is always current owner.
- [ ] Link NYC Department of State business-entity records where legally and technically supported.
- [ ] Implement explainable entity/portfolio matching with human review for ambiguous links.
- [ ] Enable owner/LLC search across ingested HPD registrations and source-backed linked properties.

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
