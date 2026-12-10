# Ownr Handoff

**Product:** Ownr
**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Branch:** `main`
**Current release:** `0.9.0-yonkers-parcel-address-lookup`
**Product rule:** Public renter research, without account or paywall. Complaints and violations are the primary feature; ownership research follows later.


## Current implemented work — 0.9.0

- Corrected borough filtering and display to use HPD's documented numeric `boroid` (1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island). The HPD text borough code is also normalized when it contains `1`–`5`; generic `NEW YORK` no longer becomes Manhattan unless a validated Manhattan ZIP or borough ID supports that label. Direct complaint/violation fallback follows the same rules.
- Photon address suggestions continue to prioritize explicit borough/district/county before generic postal city and validated NYC ZIP fallback. Nassau County 110xx ZIPs are not treated wholesale as Queens.
- Added plain-language explanations for HPD violation wording, Class A/B/C/I, condition-specific Class C deadlines, complaint categories and outcomes, mixed complaint states, rent-impairing flags, and common DOB record types. Class I is described as an HPD order/information notice, including repair or repair/vacate orders.
- Added plain-language descriptions for known HPD current status codes, including failed reinspection, false certification, owner correction certification, no-access attempts, reopened/closed records, and deadline postponement. Unknown codes remain clearly identified as agency wording rather than assigned guessed meanings.
- Every condition row starts with one concise plain-English explanation. Available source descriptions, dates, statuses, and returned details are visible inline; visitors do not need to expand a disclosure to understand what the agency record says.
- Generic “New York” postal locality is no longer normalized to Manhattan; if `boroid`, explicit borough/county, and validated ZIP do not identify a borough, Ownr displays “Borough not confirmed.”
- Raw HPD building/violation IDs remain in secondary building details; visible descriptions, dates, statuses, and useful source fields stay in the main record rows.
- A serious safety/rent-impairing flag is explained as an HPD source designation, not proof of the present physical condition or standalone permission to withhold rent.
- Complaints remain separate from formal violations; open/closed states refer to agency records, not a fresh inspection today. Missing descriptions do not receive invented Class C deadlines.
- Added regression coverage for HPD numeric borough IDs, Bronx ZIP fallback, ambiguous `NEW YORK` labels, direct complaint/violation matching, Class I and Class C explanations, known status codes, and plain-language record rendering.
- Added a read-only address-to-parcel lookup for Yonkers using Westchester County GIS Yonkers Tax Parcels layer 483. It returns parcel number, situs address, municipality, ZIP, and known property-class labels; owner-name and owner-address fields are excluded. The connector remains `in_progress` pending live Vercel verification.
- A full Next.js typecheck/build, live Westchester ArcGIS request from Vercel, and deployed browser verification remain outstanding. The sandbox could not independently reach the live GIS query endpoint; do not claim the parcel connector is production-verified until a representative Yonkers address is tested on the deployed site.

## Current product state

Ownr is a free renter-focused public building-record lookup. Visitors need no account and do not pay for searches or reports. The main job is to help a renter understand a building's complaints and violations before deciding whether to move in; ownership, LLC/entity networks, deeds, portfolio maps, and monitoring remain deferred.

The owner reports that Ownr is live at https://own-r.vercel.app. Address suggestions cover NYC, Yonkers, and New Jersey. Live building-condition records are NYC HPD/DOB. Yonkers now has an on-demand Westchester County parcel lookup and direct links to the official CitySquared Building Violations Registry, Housing & Buildings, the new-complaint intake form, and the assessment viewer. Full address-level Yonkers complaint/violation history is not yet integrated because a documented public query API or complete supported data export has not been verified. New Jersey condition records are not connected. The current visitor search has Bronx-aware address labels, plain-language records, consistent MM/DD/YYYY dates, and two full-width DOB record cards. DOB complaints are separate from the combined civil-penalty/safety-violation/OATH-ECB enforcement list; both are newest first, with source descriptions and details visible inline. Long methodology notes remain collapsed. This session did not independently verify a production browser search, live Photon response, or current deployment commit.

## Repository continuity and base

- The latest owner-confirmed source snapshot available in this sandbox is the `0.8.0` DOB date-normalization and record-card state. The Yonkers 0.9.0 work was applied on top of that snapshot. A fresh clone of the current remote `main` was not available in this session.
- A fresh Git clone/full `main` SHA could not be independently retrieved in this session. `base_sha` is therefore null in the delivery manifest; the SHA is informational only and never an import gate.
- Always start future work from the newest owner-confirmed `main` state. If Git transport is unavailable, use the latest known delivery state and be explicit about that limitation; never ask the owner to upload a ZIP.
- The owner works through GitHub's mobile/web file upload flow. Ordinary delta ZIPs go into `uploads/` and are imported by the installed `.github/workflows/import-zip.yml`.
- Preserve `.github/workflows/import-zip.yml`. It must not be included in ordinary update ZIPs. It validates, extracts, and commits files; it does not host/deploy the website. Vercel Git integration handles production hosting.
- Every delivery is fresh. Record the exact starting commit when available, but do not reject an update because a SHA is missing or differs; do not roll back or reuse old ZIPs merely to satisfy a stale SHA.

## Active NYC renter-search sources

### HPD

- Buildings Subject to HPD Jurisdiction: `kj4p-ruqc` (monthly). This is broader than the registration dataset but is not a directory of every NYC building.
- Housing Maintenance Code Violations: `wvxf-dwi5` (daily).
- Housing Maintenance Code Complaints and Problems: `ygpa-z7cr` (daily).
- Search begins with the HPD jurisdiction building index, joins condition rows by HPD Building ID, and falls back to direct address matching against the daily complaints and violations datasets if the monthly index misses an address or is unavailable.
- The renter-search route does not query registration or contact datasets.
- HPD complaint problems are row-based; one complaint can include multiple problem rows. Show distinct complaint IDs separately from problem-row counts.
- Preserve HPD Class A/B/C/I, open/closed status, dates, descriptions, and `RentImpairing` source flags. An open source status does not prove the physical condition remains today.
- Up to 5,000 condition rows per HPD dataset/query are returned; reaching the cap is disclosed and may mean additional records exist.

### Department of Buildings

- DOB Complaints Received: `eabe-havv` (daily).
- Older DOB BIS civil penalties: `3h2n-5cm9` (weekdays).
- DOB NOW Safety Violations: `855j-jady` (daily).
- DOB ECB/OATH summonses: `6bgk-3dad` (weekdays).
- DOB complaints are reports received by the agency, including reports originating from 311 or entered by staff; they are not proof that a condition was substantiated.
- Older BIS penalties, DOB NOW safety violations, and OATH/ECB summonses are separate record families with different status meanings. Some civil penalties may overlap between the older and newer datasets; do not sum raw rows as unique violations.
- Complaint, older violation, and safety-violation datasets may be queried by normalized address where their schema contains the subject building address. HPD-linked BINs are also used where available.
- ECB summonses are matched only by an HPD-linked subject-building BIN. Respondent address fields identify a cited party and are not treated as the building's address. When no HPD BIN is available, the ECB source is explicitly `not_searched`.
- Each DOB dataset is capped at 750 records per address search. A reached cap is disclosed.

## Technical and data limitations

- HPD and DOB results are live read-only Socrata queries, not bulk ingestion. No raw source rows are persisted in Neon.
- Requests are cached for ten minutes. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only; it is not required for a basic visitor lookup.
- A missing row or unavailable source is not evidence of zero history or a safe building.
- Address-range buildings, spelling variations, records without stable building IDs/BINs, and agency datasets outside the active connectors may be missed.
- Source-specific API calls have not yet been validated from a production Vercel deployment. Mocked tests do not count as live integration verification.
- No property safety score or pass/fail judgment is permitted.

## Hosting decision

Host the full-stack Next.js application on **Vercel**, not GitHub Pages. GitHub Actions `import-zip.yml` only validates, extracts, and commits uploaded source files to `main`; it does not host or deploy Ownr. After the owner connects `n0nam3-bot/Ownr` to a Vercel project and selects `main` as the production branch, Vercel Git integration should deploy each successful import commit. The owner reports the production site is live at `https://own-r.vercel.app`. The domain and deployment are owner-confirmed, but a production API/search smoke test was not independently run in this session. No `pages.yml` is required.

## Latest Vercel build failure and correction (0.5.1)

- Vercel's production build for commit prefix `21558c3` compiled the Next.js bundle successfully, then failed during TypeScript checking. It reported two strict typing errors in `src/app/search/page.tsx`: the selected region was inferred as `string` rather than `SearchRegion`, and the Yonkers/New Jersey `sourceLinks` conditional inferred optional `undefined` keys instead of `Record<string, string>`.
- Corrected the search page by importing `SearchRegion`, typing `regionLabels` as `Record<SearchRegion, string>`, and declaring the parsed route region as `SearchRegion`. Corrected the search service by explicitly typing the selected jurisdiction's source-link map as `Record<string, string>` before returning it. No type suppression or compiler relaxation was added.
- Incremented the application/package release to `0.5.1-typescript-search-fix`. The Vercel log proves commit `21558c3` was the build input; the full base SHA was not resolved in this sandbox and is not an update gate.
- The exact code fix is expected to remove the two reported compiler errors. A full `npm run typecheck` and `npm run build` still must pass in Vercel after this ZIP is imported; those results are not claimed in advance.

## Historical visual redesign and search UX — 0.6.0 (superseded by 0.7.0)

- Applied a Hallmark-inspired redesign direction: a restrained municipal public-record desk using editorial display typography, archival blue, neutral surfaces, fine rules, and data-led layouts. A companion anti-slop audit was translated into a project-specific `DESIGN.md` contract and UI regression tests; the external Avoid AI Design scanner and Hallmark browser linter were not run in this sandbox.
- Replaced the forest/lime palette, decorative grid/orbs, oversized split hero treatment, repeated rounded panels, and numbered feature tiles. The new homepage makes address search the primary action and presents active public-record types in a plain ledger.
- Simplified the wordmark and navigation; removed decorative icon treatment; updated page metadata, source directory presentation, about page, and responsive layout.
- This prior 0.6.0 state was superseded by release 0.7.0: address suggestions now support NYC, Yonkers, and New Jersey, while live building-condition records remain NYC-only.
- Search results now provide an editable address field at the top, use the searched address in the page heading, remove the duplicate address summary, and retain the existing HPD/DOB connectors, records, source links, status reporting, query-cap disclosures, and complaint/violation caveats.
- Homepage source links now prioritize active NYC HPD/DOB source groups rather than future parcel/ownership datasets. Ownership, LLC, and portfolio research remain deferred.
- Updated `package.json` and `src/lib/release.ts` to `0.6.0-municipal-record-desk`. Added `DESIGN.md` and `tests/design-contract.test.mjs` to protect visual principles and renter-search functionality.
- The redesign changes presentation and truthful coverage messaging; it does not claim to improve data matching or add a new data source. The next work priority remains live-search validation and address-matching quality.

## Verification baseline for release 0.5.0

See `docs/operations/LAST_DELIVERY.json` for the exact archive manifest and checks. This code snapshot has passing Node connector/source tests and ZIP-importer tests, plus TypeScript/TSX syntax validation. Full TypeScript typecheck and Next.js production build are not verified because project dependencies are unavailable in the sandbox. Real Socrata responses, production Vercel deployment, visitor searches, and Neon migration are not verified.

## Next engineering priorities

1. Import this redesign delta, verify the GitHub Actions commit, then confirm Vercel automatically deploys the new `main` commit to `https://own-r.vercel.app`; check `/api/health`.
2. Test representative NYC addresses in all five boroughs against the live HPD and DOB APIs. Verify address matching, returned field names, BIN joins, source statuses, freshness, cache behavior, and source caps.
3. Improve address-range matching, pagination/continuation, record deduplication and completeness indicators before describing NYC coverage as comprehensive.
4. Audit and implement NYC DOB permits/inspections and other useful renter-condition records where official access and semantics are clear.
5. Build Yonkers, then New Jersey renter-history connectors, with municipality/source-specific coverage disclosures.
6. Defer ownership/LLC/deed/portfolio research until renter-focused history is dependable.

## Delivery workflow rules

- Every update is a fresh delta against the latest available `main`. A SHA is historical metadata only; a mismatch or unavailable SHA must never block an update, trigger rollback, or require reuse of an older ZIP.
- Do not ask the owner for a repository ZIP or previous delivery ZIP.
- Ordinary ZIPs contain complete changed/new files at exact repository-relative paths and are uploaded to `uploads/`.
- Always update `HANDOFF.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json`, plus affected documentation. Update `PROJECT_MAP.md` and source inventory when structure/integrations change.
- Update `src/lib/release.ts` whenever application behavior changes.
- Preserve `uploads/.gitkeep` and the installed import workflow. Never include `.github/workflows/` in an ordinary update ZIP.
- Owner works through GitHub's phone/web interface. Provide concise steps only when the owner needs to act.


## Yonkers parcel verification — 0.9.0

- Added `src/lib/jurisdictions/yonkers/parcels.mjs`, a read-only, address-based lookup against Westchester County GIS Municipal Tax Parcels, Yonkers layer 483. The query returns parcel number, situs address, municipality, ZIP, and property-class code only; owner-name and owner-address fields are intentionally excluded from the renter search.
- The code translates New York property class `411` to “Apartments” using the NYS Department of Taxation and Finance reference. Unknown codes remain untranslated. Property class is an assessment category, not an inspection, apartment count, occupancy, or safety finding.
- The search results link to the City's CitySquared Building Violations Registry, Housing & Buildings, complaint-intake form, and Online Property Viewer. The complaint form is explicitly labeled as a way to file a new complaint, not retrieve past complaints.
- Yonkers has no inline complaint/violation history yet. The City links its public Building Violations Registry to CitySquared; the portal is usually updated weekly and inspection data may take up to 21 business days. No documented public address-query API or complete supported export has been verified. Do not scrape or reverse-engineer private portal endpoints.
- Health metadata separates Yonkers parcel lookup from live condition-record coverage. Do not mark Yonkers as a live condition-record jurisdiction.
- Regression tests cover address parsing, safe SQL filtering, parcel field minimization, class 411 translation, no-match/error handling, portal-only limitations, search routing, and health metadata.

## DOB record cards and date normalization — 0.8.0

- Added `src/lib/date-format.mjs` and declarations. It parses month-name dates such as `Mar 3, 2018`, compact DOB dates such as `19940609`, ISO dates/timestamps, and US slash/hyphen dates, then displays all dates as `MM/DD/YYYY`. The same parser is used for sorting.
- The DOB Complaints card contains every returned DOB complaint, ordered newest first. The Enforcement card combines BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses, ordered newest first while retaining each source type.
- All available descriptions, dates, statuses, and relevant response/hearing/disposition details are visible inline. Generic repeated DOB boilerplate was removed from per-record rows; card-level notes explain the record family once.
- Source methodology and query-limit caveats are kept under a collapsed `About these records and sources` section; record descriptions themselves are not hidden.
- When a source is unavailable and no records are returned, its card displays an unknown count rather than misleading visitors with zero. Partial counts are accompanied by an incomplete-source notice.
