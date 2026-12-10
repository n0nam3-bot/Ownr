# Ownr Project Bible

## Product identity

- **Name:** Ownr.
- **Positioning:** Public building-record lookup for renters in New York City, Yonkers, and New Jersey.
- **Primary audience:** People considering a rental who want to review reported housing problems and government violations before signing a lease.
- **Primary feature:** Address-based building history, with complaints and violations more prominent than ownership information.
- **Access policy:** Core searches and public-record results remain free and usable without accounts or paywalls. Do not introduce paid API/data services or visitor billing without explicit approval.

## Non-negotiable trust principles

- Source provenance is a first-class data model, not a citation added after the fact.
- Complaints/reports and agency-issued violations must remain distinct.
- HPD complaint problems are row-based: one complaint can contain multiple problem rows. Count distinct complaint IDs separately from problem rows.
- Preserve source statuses, dates, descriptions, and record types. An open source violation is active in the agency record; it does not prove the physical condition remains today.
- HPD classes retain their official meaning: Class A non-hazardous, Class B hazardous, Class C immediately hazardous, and Class I an order/information notice, including repair or repair/vacate orders. Explain Class C correction timing by condition; never invent a universal deadline.
- When supplied by HPD, show `RentImpairing` as a serious fire/life/health/safety designation. It is not a live inspection, does not prove the condition remains today, and is not by itself permission to stop paying rent.
- Never create a pass/fail, safe/unsafe, landlord, or opaque building score from incomplete public records.
- Missing, stale, capped, redacted, or inaccessible information is shown as such, never as zero or as evidence that a property is safe.
- Keep the source agency and link visible for each record category.

## Address discovery and geographic coverage

- Photon/OpenStreetMap address autocomplete supports NYC, Yonkers, and New Jersey. Yonkers additionally has an on-demand, read-only Westchester County parcel/address lookup; this is parcel verification, not housing-condition history.
- NYC HPD and DOB are the current live building-condition search connectors. Yonkers has a Westchester County parcel lookup and links to official City records, but its City complaints/violations history is not integrated into Ownr. New Jersey remains address-lookup-only until condition-record connectors are verified.
- Suggestions are best-effort, limited to building-address results, debounced, cancellable, cached, filtered by selected jurisdiction, and attributed to OpenStreetMap. Show loading during debounce/fetch; do not flash a false no-results state before a request completes. Manual entry must remain available.
- The public Photon demo server has no availability guarantee and is for occasional use. Evaluate a dedicated geocoding service or self-hosting before high-volume production use.

## NYC source and matching rules

- HPD search starts with Buildings Subject to HPD Jurisdiction (`kj4p-ruqc`), joins housing-code violations (`wvxf-dwi5`) and complaint problems (`ygpa-z7cr`) by HPD Building ID, and falls back to daily condition datasets by address if the monthly building index misses or is unavailable.
- HPD's building index is broader than multiple-dwelling registrations but is not a directory of every NYC building. Do not query registration or contact datasets for the renter-search path.
- DOB complaints (`eabe-havv`), older BIS civil penalties (`3h2n-5cm9`), DOB NOW safety violations (`855j-jady`), and OATH/ECB summonses (`6bgk-3dad`) are distinct record families with different status meanings and possible overlap.
- DOB complaints, older violations, and safety violations may use a published subject-building address. ECB summonses are matched only through an HPD-linked subject-building BIN; respondent addresses identify cited parties, not necessarily the property.
- Normalize dates from source formats to `MM/DD/YYYY`; sort using the same parsed date, newest first. Keep all DOB complaints in one full-width card and DOB enforcement records in a separate full-width card. Available descriptions and relevant fields remain visible inline.
- Display NYC boroughs using documented HPD numeric `boroid` first: 1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island. Use explicit borough/district/county values next and validated ZIP inference only as fallback. Generic `NEW YORK` is not sufficient to infer Manhattan; display “Borough not confirmed” where appropriate.

## Yonkers rules

- `src/lib/jurisdictions/yonkers/parcels.mjs` performs a read-only address lookup against Westchester County's Yonkers Tax Parcels feature layer 483.
- Return parcel identifier, situs address, apartment/unit field, municipality, ZIP, state, and property-class code where published. `OWNERNAME` and `OWNERADDRESS` are excluded from query fields and output.
- Translate only verified New York property class `411` to “Apartments” using the NYS Department of Taxation and Finance reference. Unknown codes remain untranslated; property class is not unit count, occupancy, inspection, or safety status.
- Parcel information is general reference, not a survey, deed/title determination, building inspection, or safety assessment.
- Link to the official CitySquared Building Violations Registry, Housing & Buildings, complaint intake, assessment viewer, and Westchester parcel map. The complaint intake form is for filing a new complaint, not retrieving historical reports.
- No documented public address-query API or complete supported export for CitySquared building complaints/violations has been verified. Do not scrape or reverse-engineer its portal. The registry is usually updated weekly; inspection information may take up to 21 business days.
- Keep Yonkers as parcel lookup / official portal access only. Do not classify it as a live condition-record jurisdiction until a documented source and live verification support that claim.

## New Jersey boundary

- New Jersey currently supports address discovery only. Do not show invented condition records or imply that the building has no history. Add a condition connector only after official source access, coverage, update cadence, and record semantics are verified.

## Secondary ownership principles

- Registered contacts, agents, deed parties, assessed owners, and beneficial owners are separate concepts.
- A relationship graph must explain each evidence edge. Address similarity and shared registered-agent details are discovery signals only, never proof of ownership.
- Historical records retain their effective dates and original status. Ownership, LLC/entity networks, deeds, portfolio maps, and monitoring remain deferred until renter-focused history is dependable.

## Interface principles

- One primary task on the homepage: search for a building address.
- Use a compact sans-serif interface, white/neutral surfaces, restrained archival-blue accent, plain separators, fine rules, and record-led layouts.
- No promotional feature grids, testimonials, repeated “free” claims, redundant help copy, decorative animation, gradients, glowing decorations, or excessive shadows/rounding.
- Show loading immediately during autocomplete debounce/fetch and search navigation. Disable submission while pending and block rapid duplicate submits. The area selector must filter suggestions, not merely alter the result route.
- Preserve every route, query parameter, data call, record field, source link, and interactive control when changing presentation. Read `DESIGN.md` before visitor-facing UI work.

## Technical baseline

- Next.js App Router, TypeScript, React, and Tailwind CSS.
- Vercel is the selected hosting platform. The owner reports production at `https://own-r.vercel.app`; verify deployment and health after each imported change.
- GitHub Actions only imports ZIP updates and commits to `main`; it does not publish the website. Vercel Git integration handles deployment.
- Jurisdiction-specific source adapters feed normalized search contracts, but their source record types and UI renderers must remain jurisdiction-specific.
- NYC HPD Socrata requests are cached for ten minutes. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.
- Neon PostgreSQL is planned for durable ingestion after core public-search coverage is reliable. MapLibre is planned after geospatial sources are integrated.

## Current release — 0.9.1

- The 0.9.0 baseline introduced the Yonkers parcel lookup, property-class translation, official City-record links, plain-language NYC HPD/DOB explanations, borough-ID correction, and normalized DOB record cards/dates.
- The 0.9.1 patch fixes strict TypeScript result typing in `src/app/search/page.tsx`: the Yonkers connector's whole return type is used instead of an invalid `Extract` that became `never`, and NYC HPD records are structurally narrowed before being passed to the NYC-only result renderer.
- A focused regression test protects the Yonkers result alias, mixed-jurisdiction heading, and HPD-only renderer boundary. Strict TypeScript stays enabled; no type suppression or compiler relaxation is permitted.
- The Vercel build for base commit `243a496` compiled successfully but failed at TypeScript checking. The correction is prepared for ZIP import; a full application typecheck/build and production deployment remain unverified until Vercel processes the imported commit.

## Decisions

- Keep core search and results free and usable without an account.
- Do not require visitor login to view public building history.
- Prioritize complaints, violations, enforcement, and building-condition history; defer ownership networks, LLC research, deeds, and portfolio tools.
- Keep source-catalog status separate from actual connector/ingestion health.
- Never infer safety from missing or incomplete public records.
- Never merge record types from different jurisdictions merely to simplify rendering; use explicit type guards and jurisdiction-specific components.
