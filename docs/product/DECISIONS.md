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

## 2026-12-10 — Plain-language records and borough-correct addresses

**Decision:** Ownr presents a short, plain-English interpretation of each complaint or violation first, while retaining the exact agency wording in an optional disclosure. The same rendering applies to expanded/older rows. Unknown codes are never given guessed meanings. Complaint, violation, summons, penalty, and safety record types remain separate.

**Reason:** The primary audience is renters, not inspectors or code-enforcement staff. Visitors need to understand what was reported, what the agency formally recorded, the status of the source record, and when it was recorded. This historical disclosure pattern was superseded in 0.8.0: agency descriptions and useful source fields are now visible inline.

**Address rule:** Specific district/county/borough values take priority over generic “New York” postal localities. ZIP inference is a fallback and must not classify every 110xx ZIP as Queens because those ZIPs also include Nassau County.



## 2026-12-10 — HPD borough IDs and understandable enforcement status (0.7.4)

**Decision:** Use HPD's numeric `boroid` as the primary borough identifier; generic `NEW YORK` locality is ambiguous and must never identify Manhattan by itself. Present each record with one concise plain-English explanation; keep IDs and exact agency wording in an optional disclosure.

**Reason:** HPD Open Data defines numeric borough codes (1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island). Some datasets expose the code in a text field. Plain-language descriptions must preserve source status and legal meaning without turning an open/closed flag into a claim about current physical conditions. HPD Class C correction timing varies by condition; Class I is an order/information notice, not a standard A/B/C hazard category. The optional-disclosure presentation in this historical decision was superseded by 0.8.0.


## 2026-12-10 — Remove generic New York borough inference and simplify record rows

**Decision:** Treat generic `New York`/`New York City` locality values as ambiguous, never as Manhattan. Prefer HPD's numeric `boroid`, explicit borough/county, and validated ZIP evidence. If no source supports a borough label, display “Borough not confirmed.” Public record rows use one direct plain-English explanation; technical record identifiers and raw agency fields remain in an optional original-record disclosure.

**Reason:** Postal locality is not the same thing as borough. The default view should be understandable to renters and should not expose technical IDs as if they were meaningful property facts.


## 2026-12-10 — Uniform public-record dates and DOB record ledgers (0.8.0)

**Decision:** Display all public-record dates as `MM/DD/YYYY`, regardless of source formatting. Parse month-name dates, compact `YYYYMMDD`, ISO timestamps, and US numeric dates with one shared utility; use the same parsed calendar date for newest-first sorting.

Display DOB complaints in one dedicated card. Display BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses in one enforcement card. Both cards show every returned record newest first. All available record descriptions, dates, statuses, and relevant source fields are visible inline; visitors are not required to click to reveal the agency description. Long methodology and source caveats stay collapsed separately.

**Reason:** The previous result view used inconsistent date formats and repeated generic explanatory text on individual records. Renters need a chronological, scannable record history with the actual agency description visible without extra interaction. Grouping is a presentation decision only; distinct source record types and potential dataset overlap remain explicit.


## 2026-12-10 — Yonkers parcel verification before City condition-history integration (0.9.0)

**Decision:** Add a read-only address-to-parcel lookup using Westchester County GIS Yonkers Parcels layer 483. Return parcel identifiers, situs address, municipality, ZIP, and only verified property-class labels; do not request or show owner fields. Link to the City's Building Violations Registry/CitySquared, Housing & Buildings, complaint intake, and assessment viewer. Keep Yonkers City complaint/violation history marked portal-only until a documented public address-query API or complete supported export is verified.

**Reason:** The County exposes a public queryable parcel feature layer, while the City's public registry links to CitySquared and provides update-delay caveats but no verified documented address-query endpoint. A complaint intake form is not historical data. Showing fabricated, scraped, or unverified history would mislead renters. The City says its registry is usually updated weekly and inspection data may take up to 21 business days.
