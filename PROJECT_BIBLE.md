# Ownr Project Bible

## Product identity

- **Name:** Ownr.
- **Positioning:** Free public housing-history research for renters in NYC, Yonkers, and New Jersey.
- **Primary audience:** People considering a rental who want to review reported housing problems and government violations before signing a lease.
- **Primary feature:** Address-based building history, with complaints and violations more prominent than ownership information.
- **Access policy:** Core property searches and public-record results remain free to visitors. No account, subscription, paid report, or paywall for core search. Do not introduce paid API/data services or visitor billing without an explicit product decision from the owner.

## Non-negotiable trust principles

- Source provenance is a first-class data model, not a citation added after the fact.
- Complaints/reports and agency-issued violations must remain distinct.
- The NYC HPD Complaints and Problems dataset contains one row per reported problem; one complaint can have multiple problem rows. Count distinct complaint IDs separately from problem rows.
- Preserve source statuses and dates. An open violation is active in the source records; it does not prove that the physical condition remains today.
- HPD hazard classes must be labeled accurately: Class A non-hazardous, Class B hazardous, Class C immediately hazardous. Class I records are information orders and must not be treated as a normal hazard class.
- When supplied by HPD, show the `RentImpairing` flag as an HPD source attribute. Do not reinterpret it as a live inspection or definitive statement about the present physical condition.
- Do not create a pass/fail, safe/unsafe, or opaque building score from incomplete public records.
- Missing, stale, capped, redacted, or inaccessible information must be shown as such, never as zero or as evidence that a property is safe.
- Keep the source agency and link visible for each record category.

## Secondary ownership principles

- Registered contacts, agents, deed parties, assessed owners, and beneficial owners are separate concepts.
- A relationship graph must explain the evidence edge by edge.
- Address similarity and shared registered-agent details are discovery signals only, never proof of ownership.
- Historical records must retain their effective dates and original status.

## Current technical baseline

- Next.js App Router, TypeScript, React, Tailwind CSS.
- Neon PostgreSQL planned for durable ingestion after core public-search coverage is reliable.
- MapLibre planned for maps after geospatial sources are integrated.
- Vercel is the selected hosting platform. The owner reports that production is live at `https://own-r.vercel.app`; independent health and search verification remain outstanding. GitHub Actions only imports ZIP updates and commits to `main`; it does not publish the site.
- Jurisdiction-specific source adapters feed a shared normalized schema.
- NYC HPD public Socrata requests are cached for ten minutes to reduce repeat traffic and respect public-source rate limits. An NYC Open Data app token is optional, not required for basic lookup.

## Current product boundary

The current code provides live, read-only NYC HPD and supplemental DOB renter searches. Address matching starts with Buildings Subject to HPD Jurisdiction (`kj4p-ruqc`) and retrieves housing-code violations (`wvxf-dwi5`) plus complaint problems (`ygpa-z7cr`) by HPD Building ID. If the monthly building index misses the address or is unavailable, Ownr also searches the two daily condition datasets directly by street address. The result leads with open violations, Class B/C hazard counts, open HPD Rent-Impairing flags, distinct complaint IDs, individual problem rows, dates, source links, source status, and query-cap notices. The renter-search path intentionally does not query registration contacts or owner data; ownership and portfolio research are deferred. DOB complaint reports, BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses are shown as distinct agency records, with their own status meanings and possible dataset overlap. DOB complaints, older violations, and safety violations use subject-building addresses where published; ECB summonses are matched only through an HPD-linked BIN because respondent addresses identify cited parties, not necessarily the property. HPD's building index is broader than multiple-dwelling registrations but is not a directory of every NYC building. Yonkers and New Jersey live connectors are not active. No fabricated property results are allowed.

## TypeScript build correction — 0.5.1

- Keep strict TypeScript enabled. `SearchRegion` is the canonical union used by the search service and page; UI region labels and the parsed query parameter must use that union rather than broad `string` types.
- Jurisdiction-specific external source links must be declared as `Record<string, string>` before returning conditional Yonkers/New Jersey objects, preventing inferred union members with optional `undefined` values from leaking into the API result.
- The 0.5.1 fix addresses Vercel's reported compile-success/typecheck-failure errors for build commit `21558c3`; production verification remains pending the next Vercel deployment.

## Decisions

- Keep core search and results free and usable without an account.
- Do not require visitor login to view public building history.
- Prioritize complaints, violations, enforcement and building condition history; defer ownership networks, LLC research and portfolio tools.
- Keep data-source catalog status separate from actual connector/ingestion health.
- Do not introduce an opaque landlord, owner, or property safety score.


## Visual design contract

Read `DESIGN.md` before changing any visitor-facing interface. Ownr uses a restrained municipal record-desk identity: archival blue, neutral surfaces, editorial headings, plain record ledgers, fine rules, and understated controls. Address search and source-backed housing-condition records take visual priority. Avoid gradients, glowing decorations, generic feature-card grids, numbered feature tiles, excessive shadows/rounding, all-caps micro-labels, and decorative animations. Preserve every route, data call, query parameter, record field, source link, and interactive control during redesigns. The active live search jurisdiction is NYC; do not make Yonkers or New Jersey appear selectable until their live connectors are implemented and verified.
