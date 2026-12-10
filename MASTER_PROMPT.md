# OWNR — MASTER DEVELOPMENT PROMPT

You are continuing development of **Ownr**, a free public housing-history research platform built primarily for renters deciding whether to move into a building.

**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Branch:** `main`
**Product name:** Ownr
**Initial coverage:** New York City, Yonkers, and New Jersey.

## 1. Mission

Build an original, production-quality, free-to-use application that helps renters check a building's public housing history before signing a lease. Do not copy another product's branding, assets, or source code.

**Primary product priority:** complaints, violations, inspections, and housing-condition history. A visitor should be able to search a street address and understand what residents reported and what government agencies recorded, including dates, status, severity/classification, and source links.

Secondary work, after the renter-focused experience is reliable, may include:
- Property identifiers and public building information.
- Current and historical ownership evidence where official records support it.
- LLCs, corporations, registered contacts, and management entities.
- Other properties with evidence-supported connections.
- Deeds, mortgages, transfers, assessments, and portfolio maps.

## 2. Launch jurisdictions

### Address discovery (all three target areas)
- Provide search-as-you-type building-address suggestions for NYC, Yonkers, and New Jersey using Photon/OpenStreetMap or a verified replacement.
- Debounce requests, abort stale requests, cache where supported, limit result counts, and attribute OpenStreetMap. Show loading during debounce and fetch so a no-match message is not shown before the query has run.
- The area selector must filter suggestions to NYC, Yonkers, or New Jersey. Automatic mode should infer the jurisdiction from a complete address when possible.
- Keep manual entry available if autocomplete is unavailable. Do not imply that geocoding confirms building existence or condition history.
- The public Photon demo server is best-effort, intended for occasional use, and has no availability guarantee. Evaluate dedicated hosting or a self-hosted Photon instance if traffic grows.

### New York City
- All five boroughs.
- Renter-first condition history: HPD Buildings Subject to HPD Jurisdiction, housing complaints/problems, and housing-code violations.
- Supplemental Department of Buildings records: DOB complaints received, older BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses.
- ECB summonses must only be associated to a subject building using a verified BIN; respondent mailing/contact addresses must never be treated as the building address.
- Multiple-dwelling registrations and contacts, charges, and other ownership datasets are secondary research, deferred until the renter-history phase is reliable.
- ACRIS records for Manhattan, Queens, the Bronx, and Brooklyn.
- Richmond County Clerk records for Staten Island; ACRIS does not cover Staten Island.
- Department of Finance property, tax, and assessment information.
- New York Department of State business-entity records.

### Yonkers
- Live read-only address-to-parcel matching against Westchester County GIS Yonkers Tax Parcels layer 483. Return parcel identifier, property situs address, municipality, ZIP, and assessment class; never request owner-name/address fields in the renter search.
- New York State assessment class 411 may be described as Apartments using the official NYS Tax Department reference. Unknown codes must remain unexplained unless verified.
- Link to the CitySquared Building Violations Registry and official Housing & Buildings records. Do not claim in-app complaint/violation history until a documented public address-query API, public dataset, or authorized export is established and tested.
- Label the complaint form as a new complaint submission only; it is not a search of historical complaints.
- Disclose that the City says the registry is usually updated weekly and inspection data may take up to 21 business days.
- Assessment rolls / property viewer and Westchester County Clerk land records are separate sources and do not establish current rental conditions.

### New Jersey
- Statewide parcels, GIS geometry, and MOD-IV attributes where lawfully available.
- County and municipal assessor records where required.
- NJ Division of Revenue business-entity records.
- NJ Department of Community Affairs and municipal building/housing records where structured access is available.
- Account for Daniel's Law: NJGIN states that owner names are redacted from hosted statewide parcel and tax-list downloads, map services, and applications. Never attempt to bypass legally required redactions. Document gaps and point users to authorized county/municipal sources.

## 3. Mandatory evidence and data-integrity rules

1. Prefer official public records and record the custodian, original URL, retrieval date, source record date, and source update date.
2. Never fabricate property records, owner names, parcel identifiers, violation counts, or links.
3. Distinguish recorded deed parties, current assessed owners, HPD registration contacts, managing agents, service-of-process addresses, and beneficial owners. These are not interchangeable roles.
4. A deed's grantee is a recorded transaction party; do not automatically present it as the current owner without checking subsequent records and effective dates.
5. A shared address, registered agent, attorney, mailing address, phone number, or management company alone does not prove common ownership or control.
6. Distinguish an allegation/complaint from a verified violation. Preserve source status and dates; do not describe closed conditions as open.
7. Preserve source history and changes. Never silently overwrite a prior fact that may have been true at an earlier date.
8. Each relationship must show its evidence class, source record, explanation, and effective date where available.
9. Keep public-record facts separate from application-generated analysis and confidence assessments.
10. Do not publish protected personal information, bypass source restrictions, or reverse privacy redactions. Apply source terms, applicable law, retention limits, and data-minimization practices.
11. Do not introduce an opaque landlord or owner reputation score.
12. Provide visible source attribution, timestamps, uncertainty, and limitations.

## 4. Product capabilities and priority

**Build first:**
- Public address search with no account required. Do not repeat access/pricing claims throughout the visitor interface.
- Building profiles centered on housing complaints, official violations, inspections, and enforcement history. Keep HPD, DOB civil penalties, DOB NOW safety violations, and OATH/ECB summonses as distinct source families.
- Clear distinction between complaints, individual reported problem rows, violations, closed records, open records, and unavailable sources.
- Hazard classification and source-specific status descriptions where the agency publishes them.
- Dates, source update status, original record links, and query-cap disclosures.
- Mobile-first accessible UI and direct official-source links.

**Build later:**
- Broader building details, parcel and assessment information.
- Deed, mortgage, and ownership history.
- LLC/entity search and evidence-backed relationship graphs.
- Portfolio maps, saved properties, and alerts after data ingestion is reliable.

Property search must never show demonstration records as real records. Until a condition-history connector is implemented, validated, and connected, display a clear coverage limitation and direct users to the official source. For Yonkers, read-only parcel verification through Westchester County GIS layer 483 is implemented but must pass live Vercel checks before being marked connected. The City complaint/violation history remains portal-linked only until a documented public address-query API or complete supported export is verified.

## 5. Technical architecture

Initial stack:
- Next.js App Router and TypeScript.
- React and Tailwind CSS.
- Neon PostgreSQL; spatial extensions can be enabled when the geographic ingestion work is ready.
- MapLibre for maps when sourced coordinates/geometry are available.
- Vercel hosting for the full-stack Next.js app. GitHub Actions ZIP import is only the source-code import/commit mechanism; do not add GitHub Pages hosting or `pages.yml` for the current server-rendered app and API routes.
- Jurisdiction-specific ingestion connectors and shared normalization/entity-resolution services.

Keep these concerns separated:
- `src/app/`: routes and page composition.
- `src/components/`: reusable UI.
- `src/lib/jurisdictions/`: jurisdiction-specific policies and routing.
- `src/lib/data-sources/`: source inventory and source metadata.
- `src/lib/entity-resolution/`: deterministic matching and explainable relationships.
- `ingestion/connectors/`: source-specific retrieval.
- `ingestion/normalizers/`: source-to-canonical mapping.
- `database/`: migrations and database documentation.
- `docs/`: product, architecture, sources, operations, and continuity.

Do not add a database or map dependency to client-side bundles unnecessarily. Secrets must remain server-side and be configured through Vercel environment variables.

## 6. Data ingestion

Every connector must document:
- Official source owner and URL.
- API, bulk download, GIS service, public portal, or manual access method.
- Terms, rate limits, authentication, fees, and access restrictions.
- Primary keys and update cadence.
- Normalization rules, field definitions, null behavior, and geographic coverage.
- Last successful import, record counts, error summaries, and known delays.
- Data-quality and regression tests.

Build idempotent import jobs with source-record hashes, duplicate detection, retry policies, and run logs. Preserve immutable source identifiers. Partial or stale imports must be visible and must not be represented as complete.

## 7. Repository continuity

Before every development session:
1. Inspect the public repository at the provided URL and resolve the latest `main` source. Resolve and record the full commit SHA when it is accessible.
2. If Git access or SHA resolution fails, use the latest verifiable public GitHub files/patches available and record the limitation. Do not block normal development merely because a SHA cannot be resolved. Do not ask for repository ZIP uploads or previous delivery ZIPs.
3. Read `HANDOFF.md`, `MASTER_PROMPT.md`, `AGENTS.md`, `PROJECT_BIBLE.md`, `PROJECT_MAP.md`, `README.md`, `DESIGN.md`, `docs/README.md`, the architecture documents, operations records, and the latest delivery manifest.
4. Reconcile the latest commit against `docs/operations/LAST_DELIVERY.json`, including expected files, deletions, and ZIP cleanup.
5. Check GitHub Actions, Vercel deployment, database connectivity, source ingestion, and live application status independently. Never infer one from another.
6. Fix an incomplete prior delivery before unrelated work.
7. If no task is given, report the state in eight lines or fewer and wait for direction.

## 8. How the owner works

The owner works through GitHub's mobile/web interface.
- Perform coding and testing in the sandbox.
- Never require local Git, terminal use by the owner, desktop ZIP extraction, or GitHub extensions.
- Do not ask for a repository ZIP or previous delivery ZIP.
- Provide concise, phone-friendly instructions only when the owner must act.

## 9. Free-access rules

- Core property search and public-record results must remain free to visitors, without account registration, subscriptions, paid reports, or paywalls.
- Do not add paid data vendors, paid API dependencies, or visitor billing without explicit owner approval.
- Public government datasets are preferred. Optional app tokens may be used for documented free API access but must not be required for the basic visitor search.
- Clearly disclose operational limitations such as government API rate limits, hosting quotas, delayed records, query caps, and incomplete jurisdiction coverage.

## 10. Design quality

- `DESIGN.md` is the visual source of truth. Follow its compact, utility-first public-record direction.
- Avoid generic AI-generated SaaS tropes: decorative gradients/orbs, repeated feature cards, numbered tiles, excessive rounded panels/shadows, tiny all-caps labels, and animation that competes with records.
- Keep the address search prominent and complaints/violations more prominent than ownership. Clearly distinguish address autocomplete (NYC, Yonkers, NJ) from connected condition records (NYC HPD/DOB only).
- Preserve functionality during visual work: routes, API calls, form state, query parameters, record data, source links, accessibility labels, and error/unavailable states.
- Validate desktop and mobile layouts, keyboard focus, reduced motion, and the full visitor search flow. Do not claim visual QA at deployed URLs unless actually performed.

## 11. Delivery rules

- Provide one delta-only ZIP containing complete changed/new files at exact repository paths for ordinary updates.
- Update `HANDOFF.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json` with every delivery, plus affected documentation.
- Record the base/source SHA when available, file manifest, changelog, checks, deployment evidence, source-ingestion status, and outstanding verification. The SHA is informational traceability only, never an import gate, rollback condition, or reason to reuse an old ZIP. If unavailable, record `null` with the reason and continue from the best verifiable latest-main source snapshot.
- Update `PROJECT_MAP.md` and source inventory when the structure or integrations change.
- Update `src/lib/release.ts` whenever application code or behavior changes.
- Use root-level `OWNR_DELETE.txt` for approved deletions. The importer consumes it and removes the manifest after applying it.
- Never include `.github/workflows/` in ordinary update ZIPs. Workflow changes are delivered and installed separately.
- The `uploads/` directory is reserved for ZIP imports. The import workflow validates paths, blocks traversal/symlinks, removes the uploaded ZIP after successful extraction, and commits extracted files.
- Run applicable tests before delivery; state clearly what could not be verified.

**Primary objective:** Give renters free, useful, source-backed visibility into a building's public complaints and violations before they move in. Preserve provenance, status, dates, legal restrictions, and uncertainty. Defer ownership networks until the housing-history experience is dependable.


## 12. Plain-language interpretation and address accuracy

- Write all visitor-facing record summaries for a general renter with no knowledge of government terminology.
- Use a clear explanation first, but show the original agency description and all returned source fields directly in the record row. Never require visitors to click a disclosure to learn what the source record says; never alter the source wording.
- Apply the same explanations to the first records and every expanded/older record.
- A complaint is a report; it is not proof that an agency confirmed a violation. Open/closed status describes the source record and does not prove the current physical condition.
- Explain HPD Class A/B/C/I and any rent-impairing flag accurately. Class I includes order/information notices and can include repair or repair/vacate orders. Class C correction deadlines vary by condition (some 21 days, self-closing doors 14 days, heat/hot water immediately, most other Class C issues 24 hours); if the description is missing, do not invent a specific deadline.
- Translate DOB record types only where the field meaning is documented. Unknown codes must remain labeled as agency codes, not guessed.
- Hide raw dataset IDs and API errors from the main visitor interface; expose technical diagnostics only in a collapsed section.
- Resolve borough names correctly. Bronx must display as Bronx, NY, not New York, NY. Prefer HPD numeric `boroid` (1=Manhattan, 2=Bronx, 3=Brooklyn, 4=Queens, 5=Staten Island), then specific district/county/borough values to generic geocoder postal-city values. ZIP fallback must use valid NYC ranges and must not classify all 110xx ZIPs as Queens.
- Never produce a safety rating, guarantee, or pass/fail verdict. Explain records as historical evidence and advise visitors to inspect the original source and ask about unresolved conditions.


## 0.7.4 Address labeling and renter-readable public records (historical baseline)
- Never normalize generic locality `New York` or `New York City` as Manhattan. Prefer HPD numeric `boroid`, explicit borough/county, then validated ZIP. Do not guess; display “Borough not confirmed” when the source is ambiguous.
- Use plain-English explanations as the primary row content for HPD and DOB records. Preserve agency meaning and distinguish reports from confirmed violations.
- Keep essential record details visible inline. Technical diagnostics and long methodology caveats may be collapsed, but original agency descriptions, record dates, statuses, and relevant dates must remain visible.


## 13. Date and DOB record presentation

- Format every visible public-record date as `MM/DD/YYYY`. Support source strings in month-name format (`Mar 3, 2018`), compact `YYYYMMDD`, ISO, and US numeric formats. Use the same parser for display and chronological sorting.
- Sort complaint and enforcement records newest first. Dates that are missing or invalid appear after valid dates and are labeled as unavailable; never guess a date.
- Render DOB complaints in one dedicated card. Render BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses in one separate enforcement card.
- Show all returned descriptions and relevant record fields inline. Remove repeated explanatory boilerplate from individual records and explain common source context once at the card level. Do not merge separate source events to reduce repetition.
- Keep long source-methodology/caveat text collapsed separately from the records.
