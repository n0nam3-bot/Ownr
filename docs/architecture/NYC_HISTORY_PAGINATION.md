# NYC HPD and DOB history pagination

## Purpose

A property with thousands of public records must not require Ownr to download and render all rows during the initial search. The first result should be useful quickly; older rows are fetched from NYC Open Data only when the visitor asks for another page.

## Source datasets and stable ordering

| Dataset | Socrata ID | Source page size | Order |
|---|---|---:|---|
| HPD violations | `wvxf-dwi5` | 25 per HPD Building ID | `inspectiondate DESC, violationid ASC` |
| HPD complaint problems | `ygpa-z7cr` | 25 per HPD Building ID | `received_date DESC, problem_id ASC` |
| DOB complaints | `eabe-havv` | 25 | `date_entered DESC, complaint_number ASC` |
| DOB legacy civil penalties | `3h2n-5cm9` | 25 | `issue_date DESC, isn_dob_bis_viol ASC, violation_number ASC` |
| DOB NOW safety violations | `855j-jady` | 25 | `violation_issue_date DESC, violation_number ASC` |
| OATH/ECB summonses | `6bgk-3dad` | 25 | `issue_date DESC, ecb_violation_number ASC, dob_violation_number ASC` |

The date and identifier fields are source fields; unknown values are not synthesized. The source ordering is applied before each `$limit` and `$offset` so pages have a deterministic newest-first order when records have matching dates.

## Initial search

- HPD uses the existing building-index/address matching, then requests 25 newest rows independently for each matched Building ID. If the HPD monthly building index misses, the daily condition-source address fallback first discovers matched Building IDs and then fetches each building separately.
- A single query across multiple HPD buildings is not limited to 25 globally. Per-building fan-out prevents the highest-volume building from taking another matched property's initial records.
- DOB uses the already verified address and HPD-associated BINs. Each DOB dataset returns its own first 25 matching rows; the renderer merges only for display while preserving the record-family label and source fields.
- ECB/OATH is associated with the searched subject building only through a BIN returned by HPD. Respondent addresses are never used as the searched property.

## Additional pages

The visitor-facing history card calls `POST /api/search/history-page` when the already-loaded rows have been displayed and the visitor taps **Load more**. The route validates the query, source allowlist, offset, and HPD Building ID before calling the source adapters.

- HPD pages require a numeric verified HPD Building ID and add an exact `buildingid = ...` or `building_id = ...` source predicate. The page query cannot mix multiple buildings.
- DOB pages re-check the address and HPD BIN association, then query only the requested DOB source family. A DOB enforcement page fetches 25 rows from each of its three separate enforcement datasets and merges the resulting rows for the shared newest-first card.
- A requested HPD source with status `unavailable` returns a retryable page error, not an empty successful page.
- DOB complaint-page failure is retryable. If one DOB enforcement dataset is unavailable while another responds, Ownr preserves the available rows and identifies the unavailable dataset; it does not falsely report the missing rows as zero. The page continues only through sources that returned data, while the unavailable dataset remains accessible through its official source link. If every requested enforcement dataset is unavailable, the page returns a retryable error.
- A response error remains an unavailable page, not a zero-record result. The user can retry.
- The browser holds records already loaded for the current card and displays 25 at a time. It does not receive the complete history on the initial request.

## All-time totals

Counts are deliberately separate from row pages:

- HPD violation totals and status/class summaries use grouped aggregate queries. Complaint totals group by building and complaint ID so distinct complaints can be distinguished from complaint-problem rows.
- DOB uses a separate `count(*)` query for each dataset.
- If an aggregate fails, or an HPD grouped result reaches its safety limit, the count is unknown. The visible 25-row page must never be reported as the all-time total.
- DOB enforcement totals may include overlapping records across datasets; the interface preserves source-family labels and warns that counts are not necessarily unique events.

## Safety boundary and remaining limitations

- Each source/building page uses 25 rows. Offsets are accepted from 25 through 49,975, for a maximum of 50,000 rows per source/building including the initial page. This is a request-safety ceiling, not a statement that the original agency has no older records.
- The implementation uses Socrata offset pagination, not a durable keyset cursor or Ownr's permanent record archive. If high-offset queries become slow or the source changes while a visitor pages, a future keyset strategy or snapshot ingestion may be needed.
- HPD/DOB source adapters and source mappings remain jurisdiction-specific. The pagination wrapper changes request bounds and ordering; it does not merge complaint, violation, penalty, safety, or summons semantics.
- NYC sources remain `in_progress` until the deployed application has been tested against live agency results, freshness, page ordering, aggregate counts, cache behavior, and rate limits.
- The full Next.js production build and live API calls must be checked after GitHub importer deployment. Focused Node tests and TSX syntax checks are not substitutes for those checks.


## 0.13.1 service type-safety correction

The 0.13.0 Vercel build compiled the optimized Next.js bundle but failed TypeScript checks in `src/lib/search/service.ts`. HPD and DOB `limitations` properties are optional and must be defaulted before filtering. `NycHpdSearchResult` is a discriminated union; the invalid-query variant has no `sources` or `limitations`, so the service must return that variant with empty `sources`/`limitations` before reading success-only fields. The 0.13.1 correction implements both guards without changing source query behavior.
