# NYC DOB Permit and Certificate Pagination — Implementation Contract

**Status:** Design/implementation contract; not yet implemented or production-verified.
**Target:** The four DOB permit and Certificate of Occupancy feeds already used by Ownr 0.15.0.
**Purpose:** Let visitors load older records from Ownr without replacing the agency's full-source links or weakening address/BIN matching.

## Current gap

The current `src/lib/jurisdictions/nyc/dob-property-records.mjs` connector requests the first 25 newest rows from each of four datasets and makes a separate `count(*)` request for each source. The search page renders permits and Certificates of Occupancy through `HistoryPager`, but those two instances do not pass a `paginationSource`. The `POST /api/search/history-page` route allowlist and `HistoryPageSource` type currently cover HPD violations/complaints and DOB complaints/enforcement only; they do not cover these four property-record feeds.

This means the visitor can see the first page and the independent source counts, then must open the official dataset to continue. The roadmap's next step is to add source-side pages for these existing feeds—not to add a speculative inspection source first.

## Four source contracts

| Internal key | Dataset | Address/BIN matching | Source order in current connector |
|---|---|---|---|
| `dobNowPermits` | DOB NOW: Build Approved Permits (`rbx6-tga4`) | Exact borough + house number + supported street variants, or verified BIN | `issued_date DESC,job_filing_number ASC,sequence_number ASC` |
| `dobBisPermits` | DOB BIS Permit Issuance (`ipu4-2q9a`) | Exact borough + house number + supported street variants, or verified BIN | `issuance_date DESC,permit_si_no ASC` |
| `dobLegacyCertificates` | DOB BIS Certificates of Occupancy (`bs8b-p36w`) | Exact borough + house number + supported street variants, or verified BIN | `c_o_issue_date DESC,job_number ASC,bin_number ASC` |
| `dobNowCertificates` | DOB NOW Certificates of Occupancy (`pkdm-hqz6`) | Verified seven-digit subject BIN only | `c_of_o_issuance_date DESC,job_filing_name ASC,c_of_o_sequence ASC` |

Keep these sources separate in status reporting and counts. Do not add their counts together and label the sum unique permits or certificates. BIS and DOB NOW records can overlap or describe different stages of a filing lifecycle.

## Required request and matching behavior

1. Use a source-specific, server-side pagination operation. Validate the normalized NYC query, requested source/group, and offset. Keep the current initial page size of 25 and the existing 50,000-row per-source offset safety ceiling unless a separately tested cursor strategy replaces it.
2. Re-create the same source-specific `$where` used for the first page. Do not build a broad citywide query and filter the returned page in the browser; rows outside the subject building could consume the page and hide matching records.
3. The API must derive the accepted BIN set on the server. Never trust a `buildingBins` array supplied by the browser. Accepted seeds are limited to (a) HPD matched-building rows or (b) this connector's own exact borough + house-number + street matches from DOB NOW permits, BIS permits, and legacy BIS C/Os.
4. For `pkdm-hqz6`, query only the `bin` field against verified seven-digit subject BINs. Do not select, filter, sort, or use `house_no`, `street_name`, or `zip_code`; those columns describe filer/owner address information, not the subject property.
5. DOB complaints, DOB violations, civil penalties, DOB NOW safety-enforcement rows, and OATH/ECB respondent records must never seed subject-building BIN identity.
6. Use the dataset's configured fields, order, and deterministic tie-breakers for every page. Do not silently change the existing `ORDER BY` between page requests. Keep raw source identifiers in record keys so cross-source records are not accidentally merged.
7. Current C/O pages must use the same trusted BIN provenance that would have been used for the initial result. An invalid or unverified BIN must produce a not-searched/unknown source state, not an empty successful search.
8. Keep each source's count independent. A page response must not turn a failed count request into zero, and one feed's outage must not suppress the other feed's successful rows.

## UI and paging contract

- Preserve the existing two-card presentation: **Construction permits** and **Certificates of Occupancy** remain separate cards from complaints and violations.
- Permit-card pagination operates across `dobNowPermits` and `dobBisPermits`; C/O-card pagination operates across `dobLegacyCertificates` and `dobNowCertificates`. The implementation may issue one request per underlying dataset or one grouped request, but it must retain independent per-source offsets and report which underlying sources were unavailable.
- If a grouped request returns up to 25 rows from each of two feeds, the client may merge and sort the resulting rows for display, but it must not claim that a single click fetched exactly 25 combined source records. The visible “loaded” count should describe actual rows held by the client.
- If one underlying source has no more pages while the other does, pagination must continue for the remaining source without skipping rows or repeatedly presenting the exhausted source as a new result.
- Preserve a clear loading state, retry action, partial-source warning, source-cap message, and direct official-source links. The full agency dataset remains available even after Ownr reaches its offset ceiling.
- Source counts stay labelled by dataset. Never replace them with a combined “unique” count without a documented cross-dataset identity rule.

## Likely integration points

- `src/lib/jurisdictions/nyc/dob-property-records.mjs`: expose a server-side source-page operation that reuses the existing parser, dataset definitions, `buildWhere`, row matchers, and `mapPermit` / `mapCertificate` functions.
- `src/lib/search/history-pagination.mjs` and `.d.mts`: extend the supported source/group contract and return the same `HistoryPageRecord` shape used by `HistoryPager`.
- `src/app/api/search/history-page/route.ts`: add only the new fixed allowlisted source/group identifiers; validate offsets and request sizes. Never accept arbitrary dataset IDs or SoQL fragments from the client.
- `src/components/history-pager.tsx`: support the correct source/group pagination state, including separate offsets if the server pages each underlying feed independently.
- `src/app/search/page.tsx`: wire pagination into the permit and C/O cards; retain their existing source counts and official links.

## Required tests before release

- Each of the four feeds returns its correct second page with the exact existing `$where`, `$select`, `$order`, `$limit`, and expected `$offset`.
- Matching stays borough-qualified and exact; a same house/street in another borough is rejected.
- Current DOB NOW C/O only receives verified seven-digit BINs from allowed seed sources; browser-supplied BINs are ignored/rejected; filer-address columns never appear in query fields or filters.
- No BIN seed path can consume DOB complaint, violation, civil-penalty, safety-enforcement, or OATH/ECB respondent data.
- All four source counts remain separate and independent; count failures remain unknown; partial data-source outages do not erase successful rows.
- Ordering and identifier tie-breakers remain stable across first and later pages; record keys remain source-specific; the UI does not double-count overlapping records as unique.
- Offset validation rejects negative, non-integer, non-page-aligned, and over-cap values. The 50,000-row ceiling is disclosed without implying that older agency records do not exist.
- Route tests cover allowed sources only, invalid payloads, API failure handling, partial-source warnings, and retry behavior.
- Full `npm test`, `npm run typecheck`, and `npm run build` pass after integration; then verify representative live NYC addresses through Vercel in all five boroughs.

## Explicit non-goals

This task does not add owner, applicant, tenant, or business-operator lookup; does not add Electrical, Elevator, or Limited Alteration Application permit feeds; does not add inspection outcomes; and does not change complaints into confirmed violations. Inspection-source work follows this pagination task and is separately audited in `NYC_DOB_INSPECTION_SOURCE_AUDIT.md`.
