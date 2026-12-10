# Ownr Project Bible

## Product identity

- **Name:** Ownr.
- **Positioning:** Public building-record lookup for renters in NYC, Yonkers, and New Jersey.
- **Primary audience:** People considering a rental who want to review reported housing problems and government violations before signing a lease.
- **Primary feature:** Address-based building history, with complaints and violations more prominent than ownership information.
- **Access policy:** Core property searches and public-record results remain free to visitors, without accounts or paywalls. Keep this policy in product documentation, not repeated throughout the visitor interface. Do not introduce paid API/data services or visitor billing without explicit approval.

## Non-negotiable trust principles

- Source provenance is a first-class data model, not a citation added after the fact.
- Complaints/reports and agency-issued violations must remain distinct.
- The NYC HPD Complaints and Problems dataset contains one row per reported problem; one complaint can have multiple problem rows. Count distinct complaint IDs separately from problem rows.
- Preserve source statuses and dates. An open violation is active in the source records; it does not prove that the physical condition remains today.
- HPD classes must retain their official meaning: Class A non-hazardous, Class B hazardous, Class C immediately hazardous, and Class I an order/information notice (including repair or repair/vacate orders). Explain Class C correction timing by condition; do not invent a universal deadline.
- When supplied by HPD, show the `RentImpairing` flag as a serious fire/life/health/safety designation. It is not a live inspection, does not prove the condition remains today, and is not by itself permission for a tenant to stop paying rent.
- Do not create a pass/fail, safe/unsafe, or opaque building score from incomplete public records.
- Missing, stale, capped, redacted, or inaccessible information must be shown as such, never as zero or as evidence that a property is safe.
- Keep the source agency and link visible for each record category.

## Address discovery and geographic coverage

- Photon/OpenStreetMap address autocomplete supports New York City, Yonkers, and New Jersey. Yonkers additionally has an on-demand, read-only Westchester County parcel/address lookup; this is parcel verification, not housing-condition history.
- NYC HPD and DOB are the current live building-condition search connectors. Yonkers has a Westchester County parcel lookup and links to official City records, but its City complaints/violations history is not integrated into Ownr. New Jersey remains address-lookup-only until condition-record connectors are verified.
- Suggestions are best-effort, limited to building-address results, debounced, cancellable, cached, filterable by the selected jurisdiction, and attributed to OpenStreetMap. Show loading during the debounce and fetch; do not flash a false no-results state before the request completes. Manual entry must remain available.
- The public Photon demo server has no availability guarantee and is for occasional use. Evaluate a dedicated geocoding service or self-hosting before high-volume production use.

## Secondary ownership principles

- Registered contacts, agents, deed parties, assessed owners, and beneficial owners are separate concepts.
- A relationship graph must explain the evidence edge by edge.
- Address similarity and shared registered-agent details are discovery signals only, never proof of ownership.
- Historical records must retain their effective dates and original status.

## Current interface principles

- One primary task on the homepage: search for a building address.
- No promotional feature grids, testimonials, repeated “free” claims, redundant help copy, or decorative animation.
- Show a loading indicator immediately during autocomplete debounce/fetch and during search navigation; disable search submission while pending and block rapid duplicate submits. The area selector must filter suggestions to NYC, Yonkers, or New Jersey rather than only changing the eventual result route.
- Use a compact sans-serif interface, plain separators, and record-led content.

## Current technical baseline

- Next.js App Router, TypeScript, React, Tailwind CSS.
- Neon PostgreSQL planned for durable ingestion after core public-search coverage is reliable.
- MapLibre planned for maps after geospatial sources are integrated.
- Vercel is the selected hosting platform. The owner reports that production is live at `https://own-r.vercel.app`; independent health and search verification remain outstanding. GitHub Actions only imports ZIP updates and commits to `main`; it does not publish the site.
- Jurisdiction-specific source adapters feed a shared normalized schema.
- NYC HPD public Socrata requests are cached for ten minutes to reduce repeat traffic and respect public-source rate limits. An NYC Open Data app token is optional, not required for basic lookup.

## Current product boundary

The current code provides address autocomplete for NYC, Yonkers, and New Jersey, live read-only NYC HPD/DOB renter searches, and a read-only Westchester County parcel lookup for Yonkers. Yonkers lookup uses Westchester County GIS layer 483 and omits owner-name/address fields. Address matching starts with Buildings Subject to HPD Jurisdiction (`kj4p-ruqc`) and retrieves housing-code violations (`wvxf-dwi5`) plus complaint problems (`ygpa-z7cr`) by HPD Building ID. If the monthly building index misses the address or is unavailable, Ownr also searches the two daily condition datasets directly by street address. The result leads with open violations, Class B/C hazard counts, open HPD Rent-Impairing flags, distinct complaint IDs, individual problem rows, dates, source links, source status, and query-cap notices. The renter-search path intentionally does not query registration contacts or owner data; ownership and portfolio research are deferred. DOB complaint reports, BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses are shown as distinct agency records, with their own status meanings and possible dataset overlap. DOB complaints, older violations, and safety violations use subject-building addresses where published; ECB summonses are matched only through an HPD-linked BIN because respondent addresses identify cited parties, not necessarily the property. HPD's building index is broader than multiple-dwelling registrations but is not a directory of every NYC building. Yonkers parcel matching is active in code but remains `in_progress` pending live Vercel verification. Yonkers City complaint/violation histories remain portal-only because no documented public address-query API has been verified. New Jersey condition-record search is not connected. No fabricated property results are allowed.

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

Read `DESIGN.md` before changing any visitor-facing interface. Ownr uses a compact, utility-first public-record interface: white/neutral surfaces, a restrained archival-blue accent, compact sans-serif typography, plain record rows, fine separators, and understated controls. Address search and source-backed housing-condition records take visual priority. Avoid gradients, glowing decorations, generic feature-card grids, numbered feature tiles, excessive shadows/rounding, all-caps micro-labels, and decorative animations. Preserve every route, data call, query parameter, record field, source link, and interactive control during redesigns. Address autocomplete is selectable for NYC, Yonkers, and New Jersey. Keep coverage distinctions explicit: NYC has live HPD/DOB condition records; Yonkers has county parcel lookup and links to CitySquared/City records but no inline complaint/violation history; New Jersey has address autocomplete only.


## Plain-language trust contract

Ownr serves renters, not code-enforcement professionals. Present the practical meaning of a record first and show its available original agency description and relevant fields inline. Keep complaints separate from violations, distinguish each agency's record type, explain class/status terms, and never infer repair, current condition, or safety from an agency status alone. Unknown agency codes remain explicitly unknown.

## NYC address labels

Display NYC borough names as Bronx, Brooklyn, Manhattan, Queens, and Staten Island. Do not repeat a generic “New York, NY” postal locality as the city for a Bronx address. Use HPD numeric `boroid` first (1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island), then specific district/borough/county values; use ZIP inference only as a fallback and exclude out-of-city ZIP ranges.


## Current release — 0.9.0

- Corrected HPD building and violation search to filter and display by its documented numeric borough ID: 1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island. If the source only supplies generic `NEW YORK` text, use a validated ZIP or leave the borough unconfirmed rather than guess Manhattan. Photon still uses explicit district/county before generic postal city and ZIP fallback.
- Present HPD and DOB records in plain language, with the available original agency descriptions and relevant record details visible inline. Do not hide a description behind a disclosure.
- Explain complaint vs violation, HPD current status codes, condition-specific Class C correction timing, Class I repair/vacate orders, rent-impairing flags, and known DOB record types. Mixed complaint states must stay mixed. Unknown codes are not guessed. Start with one concise plain-English explanation without repeated boilerplate; preserve the source description, status, dates, and relevant details in the visible record row.
- Keep technical dataset IDs and raw retrieval errors out of the default visitor view.


### 0.7.4 record readability and borough safety (historical baseline)
- Generic “New York” locality is ambiguous and must never become Manhattan without an explicit county/borough or validated ZIP.
- Prefer HPD numeric borough ID (`boroid`) and display “Borough not confirmed” when source evidence is insufficient.
- Visitor-facing record rows use one plain-English summary without repeated technical headings. Keep source IDs and original agency language optional.


### 0.8.0 DOB record ledger and date normalization

- Normalize public-record dates from month-name, compact `YYYYMMDD`, ISO, slash, and hyphen formats to `MM/DD/YYYY`. Sorting uses the same parsed calendar date.
- Display DOB complaints in one full-width card and DOB civil penalties, DOB NOW safety violations, and OATH/ECB summonses in a second full-width card. Both lists are newest first.
- Show all available source descriptions, status fields, and relevant dates directly in each record. Do not require a click to reveal the original agency description.
- Condense repeated agency boilerplate into the card-level note. Keep each distinct source event and its actual description.
- Collapse long methodology and source caveats under `About these records and sources`, not the actual records.


### Yonkers parcel lookup — 0.9.0

- `src/lib/jurisdictions/yonkers/parcels.mjs` performs read-only address matching against Westchester County's dedicated Yonkers Tax Parcels feature layer (layer 483). It returns parcel number, situs address, municipality, ZIP, and property class only; owner name/address are excluded from the query and output.
- Assessment class `411` is translated to “Apartments” using the New York State Department of Taxation and Finance property-class reference. Unknown codes remain codes; never guess a description.
- Parcel information is for general reference, not a survey, deed/title determination, building inspection, or safety assessment.
- The official Yonkers Building Violations Registry links to the CitySquared dashboard. The City says registry updates are usually weekly and inspection information may take up to 21 business days. A documented public address-query API for the complete CitySquared complaint/violation history has not been verified.
- Ownr shows portal links rather than fabricated or scraped data. The complaint intake form is clearly labeled as filing a new complaint, not searching complaint history.
- Health metadata distinguishes `parcelLookupJurisdictions: ["yonkers"]` from `liveConditionRecordJurisdictions: ["nyc"]`. The parcel source stays `in_progress` until real Vercel queries are verified.
