# Ownr Project Bible

## Product identity

- **Name:** Ownr
- **Positioning:** Evidence-led public property ownership and building research for the New York region.
- **Initial geography:** New York City, Yonkers, New Jersey.
- **Product principle:** A property is the starting point; source-backed relationships help users understand the wider ownership picture.

## Non-negotiable trust principles

- Source provenance is a first-class data model, not a citation added after the fact.
- Registered contacts, agents, deed parties, assessed owners, and beneficial owners are separate concepts.
- A relationship graph must explain the evidence edge by edge.
- Address similarity and shared registered-agent details are discovery signals only, never proof of ownership.
- Complaints and violations must remain separate.
- Historical records must retain their effective dates and original status.
- Missing, stale, redacted, or inaccessible information must be shown as such.

## Current technical baseline

- Next.js App Router, TypeScript, React, Tailwind CSS.
- Neon PostgreSQL planned for persistence.
- MapLibre planned for maps after geospatial sources are integrated.
- Vercel planned for hosting.
- Source connectors are jurisdiction-specific and feed a shared normalized schema.

## Current product boundary

The current application code includes an NYC HPD live read-only street-address lookup across Multiple Dwelling Registrations, Registration Contacts, Housing Maintenance Code Violations, and Housing Maintenance Code Complaints and Problems. It displays HPD registration expiry when supplied, and distinguishes retrieved, unavailable, and not-queried sources. Counts are capped query results, not lifetime totals. It does not persist records into Neon or provide owner/LLC/parcel search, bulk ingestion, or cross-property portfolios yet. Yonkers and New Jersey remain source-catalogued while connectors are developed. The NYC connector remains in progress until deployed live requests are verified. No sample or illustrative property records may be represented as real records.

## Decisions

- Keep core public lookup accessible without an account.
- Accounts are reserved for optional saved portfolios and notifications later.
- Build source adapters independently for NYC, Yonkers, and NJ.
- Keep data-source catalog status separate from actual connector/ingestion health.
- Do not introduce an opaque owner/landlord score.
