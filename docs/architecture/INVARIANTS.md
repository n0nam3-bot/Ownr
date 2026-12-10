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

18. Every visitor-facing record summary must be plain language and traceable to its source fields. Show the original agency description and all returned record details inline; never require an expansion to understand what the source says. A translation must not change the source classification or status.
19. Unknown agency codes must remain unknown; never invent a meaning from an unverified code.
20. Complaints remain reports, not confirmed violations. Mixed statuses within one complaint must not be simplified to a single open/closed outcome.
21. Bronx addresses must not inherit “New York, NY” as the borough label from a generic postal locality. For HPD buildings, prefer numeric `boroid` (1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island); use explicit borough/county and ZIP fallback only where needed. A generic text value `NEW YORK` does not override a Bronx ID or ZIP.

- Generic locality text “New York” is not normalized as Manhattan; require numeric `boroid`, explicit borough/county, or validated ZIP evidence.

22. Display every visitor-facing date as MM/DD/YYYY. Parse source date formats explicitly and use the same calendar date for display and newest-first sorting; invalid or missing dates must be labeled rather than guessed.
23. Display DOB complaints in one dedicated card and DOB civil penalties, DOB NOW safety violations, and OATH/ECB summonses in one enforcement card. Each card is sorted newest to oldest; do not merge distinct source events or hide descriptions behind a record-details click.


24. A Yonkers parcel match verifies only the parcel/address association. It is not a housing complaint, violation, inspection, occupancy count, deed/title determination, or safety assessment.
25. Do not request or display Westchester GIS `OWNERNAME` or `OWNERADDRESS` in the renter-first Yonkers lookup; ownership research is deferred.
26. Translate only verified NYS property class codes; code `411` may be displayed as “Apartments.” An unknown code must not be guessed, and a property class must not be used as a unit count.
27. Yonkers CitySquared records remain external until a documented public address-query API or complete supported export is verified. The complaint intake form is not a historical complaint dataset.
