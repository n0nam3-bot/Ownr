# Ownr Product and Architecture Decisions

## 2026-12-10 — Product identity and architecture

### Product identity and geography
- Product name: **Ownr**.
- Public repository: `n0nam3-bot/Ownr`; clone URL: `https://github.com/n0nam3-bot/Ownr.git`.
- Geographic goal: New York City (all five boroughs), Yonkers, and New Jersey where official public records can be lawfully and reliably integrated.
- Maintain jurisdiction-specific connectors because data structures, laws, access methods, and update schedules differ.

### Technical architecture
- Next.js App Router, TypeScript, React, Tailwind CSS, Neon PostgreSQL, and Vercel.
- MapLibre is planned after reliable geographic coordinates and geometry are available.
- Public search uses official government datasets where available. Paid data providers are not part of the product without explicit owner approval.

### Search truthfulness
- The first public search is a live, read-only NYC HPD address lookup across the Buildings Subject to HPD Jurisdiction index, housing-code violations, and complaint problems.
- If the monthly building index misses an address, query both daily condition datasets directly by address as a fallback.
- Do not query registration or contact data in the primary renter search; ownership research follows the housing-history phase.
- The search is not bulk ingestion, persistent storage, a universal property register, or owner/LLC/parcel search.
- Address suggestions cover NYC, Yonkers, and New Jersey. Live building-condition records are connected only for NYC HPD/DOB; Yonkers and NJ condition-record lookups remain pending.
- Never use fictional sample properties in production-facing search results.

### Interpretation and evidence
- Complaints are public reports, not confirmed violations. Show distinct complaint IDs separately from the reported problem rows.
- HPD violation classes must retain their official meaning: A non-hazardous, B hazardous, C immediately hazardous, and I information order.
- An HPD violation marked open is active in HPD records; it does not prove the condition remains physically present today.
- Show HPD's `RentImpairing` flag when supplied, but explain it as an agency source classification rather than a live assessment of current building conditions.
- Never create an opaque landlord/property reputation score or pass/fail safety grade.

### Free access
- Public address search and core public-record results must remain free without account registration, subscriptions, paid reports, or paywalls.
- Do not add visitor billing or paid data/API vendors without explicit owner approval.

## Secondary ownership phase

- Ownership, LLC/entity networks, deeds, mortgages, portfolios, maps, and monitoring are later phases, after housing-history coverage is dependable.
- Registered contacts, agents, deed parties, assessed owners, and beneficial owners are separate concepts.
- A shared agent/contact/address is not proof of common ownership.
- A deed grantee/party is not automatically the current owner; subsequent records and dates must be considered.
- Respect Daniel's Law redactions in New Jersey and source-specific access restrictions such as ACRIS automated-access limits.


## Hosting and delivery separation

- Host the full-stack Next.js application on Vercel. Do not use GitHub Pages for the current server-rendered pages and API route handlers.
- The installed GitHub Actions ZIP importer only validates, extracts, and commits source files; it does not publish the website. Vercel Git integration is responsible for deployments from `main` after the owner connects the repository and verifies the production project.
- Do not add `pages.yml` or a second hosting workflow. Keep the import and hosting responsibilities separate.
