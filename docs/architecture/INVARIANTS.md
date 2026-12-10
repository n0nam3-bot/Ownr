# Architecture Invariants

1. Every surfaced factual claim must be traceable to at least one source record.
2. Preserve the original source identifier, URL, observed timestamp, published/updated dates, and raw payload or immutable payload location.
3. A canonical property is scoped to a jurisdiction and a jurisdiction-specific stable key. Do not use address text alone as a parcel identity.
4. An entity name is not a unique identifier. Use official identifiers when available and retain aliases separately.
5. Property-to-entity links require a source record, role, evidence class, and explanation.
6. A recorded grantor/grantee relationship describes a transaction; it does not, by itself, establish present ownership.
7. Registration contacts, agents, service-of-process addresses, and managing agents are not necessarily beneficial owners.
8. Shared addresses and shared contacts are candidate-match features only.
9. Complaints, violations, inspections, permits, charges, and litigation are separate source concepts.
10. Source statuses are preserved verbatim; normalized status is an additional field, never a replacement.
11. Refresh cadence and stale-state must be visible at source and record level.
12. Respect source license, terms, rate limits, fees, redactions, and personal-data restrictions.
13. `catalogued` is not `connected`; `connected` requires a successful tested ingestion and freshness telemetry.
14. Empty search results are not proof that a property, owner, violation, or relationship does not exist.
15. A source outage or failed ingestion must never be masked by stale data presented as current.

16. Never use a DOB OATH/ECB respondent address as the subject property address. Associate ECB summonses to the searched property only through a verified building BIN.
17. Do not merge or sum DOB BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses as though they are one homogeneous violation type.
