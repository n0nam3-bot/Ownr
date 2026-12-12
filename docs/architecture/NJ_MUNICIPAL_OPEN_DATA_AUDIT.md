# New Jersey municipal open-data and public-summary audit — 0.15.5

**Review date:** 2026-12-12
**Status:** Newark manual public-summary and retail-food inspection lookup sources added; no new automated municipal connector.

## Executive finding

New Jersey does not have a single verified statewide public address-level feed for municipal housing complaints, inspections, code violations, or enforcement. The current municipal registry remains a seven-municipality manual-access pilot: Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, and Fort Lee.

The strongest next machine-readable candidate found in this review is a narrow Jersey City Open Data dataset for approved zoning driveways and carports. The City portal exposes a documented Open Data API and the dataset is labelled ODC-BY, but Ownr has not yet validated live endpoint responses, property matching, record currency, or production rate-limit behaviour. It remains exposed as a manual source only in the observed 0.15.4 raw-main baseline and prepared 0.15.5 delta. It must not be described as a full permit, complaint, inspection, violation, or enforcement feed.

## Newark — official Non-Compliant Landlord List

- Official City page: <https://www.newarknj.gov/666/City-of-Newark-Non-Compliant-Landlord-Li>
- Executive order: MEO-26-0001, dated February 19, 2026.
- Published information includes selected property addresses plus service activity, active conditions, violations issued, court cases, and condition-category totals.
- The City says its summary reflects a rolling 12-month period and may be updated or corrected. It is an official public summary, not a row-level case API or complete property history.
- The City aggregates measures at the landlord/controlling-ownership level; a group can span multiple properties and affiliated entities. Never attribute those group measures to a single address, reproduce the list's owner/group names, rank, or severity score, or infer that an issue remains present today.
- The source may include pending matters and the City states that inclusion is not a final legal determination.
- Ownr exposes only a manual link to the original City page. There is no scraping, extraction, automated result count, or individual-property metric assignment.

## Newark — Retail Food Establishment Health Inspection Lookup

- Official City page: <https://www.newarknj.gov/205/Health-Inspection-Lookup>
- The City Department of Health and Community Wellness says it conducts routine inspections of Newark Retail Food Establishments and directs visitors to search inspection reports by establishment address or name, then open the full report.
- The City states that covered Retail Food Establishments are to be inspected at least once per year under the cited public-health standard.
- This is a visitor-operated public search, not a documented machine-readable API or an Ownr connector. No scraping, parsing, caching, automated counts, or result ingestion is enabled.
- This is a commercial food-safety record category only. Findings apply to the inspected food operation, not necessarily the whole building, unrelated commercial tenants, residential units, or structural condition.
- Absence of a search result does not prove no inspection occurred or that the address has no other complaints, violations, or inspection records.

## Jersey City — Open Data portal and zoning approvals

- Official catalog: <https://data.jerseycitynj.gov/explore/>
- Dataset page: <https://data.jerseycitynj.gov/explore/assets/zoning-driveways-and-carports/>
- Dataset identifier: `zoning-driveways-and-carports`
- Publisher: Zoning
- Dataset description: approved zoning driveways and carports.
- Licence shown by the dataset: `ODC-BY`; preserve publisher attribution and licence reference.
- Metadata modified: 2023-02-21.
- Last processing shown by portal: 2026-06-09. Processing time is not proof that each source record is current.

### Published fields

The dataset schema identifies: `date`, `street_name`, `street_no`, `address`, `block`, `lot`, `status`, and `permit`. This is sufficient to design a future narrow query, subject to live schema validation and exact parcel reconciliation. It is not enough to infer a complaint, a building inspection, a code violation, or a complete permit history.

### API shape

The City portal exposes the Huwise/Opendatasoft Explore API v2.1. The documented API uses GET requests and JSON responses. The records endpoint supports ODSQL `where` filters, selected fields, `limit`, and `offset`. The general API documentation states a maximum records `limit` of 100 for ordinary record queries and an `offset + limit` ceiling below 10,000; the exports endpoint is intended for larger exports. Apply conservative caching and backoff for rate-limit responses. Do not use the API for broad scraping or bulk mirroring.

Example public first-page URL (not an Ownr query):

`https://data.jerseycitynj.gov/api/explore/v2.1/catalog/datasets/zoning-driveways-and-carports/records?limit=20`

### Automation decision

**Candidate only; not integrated as an automated source in 0.15.5.** Before adding a server-side connector:

1. Confirm the live API response and current schema from the production server environment.
2. Query by exact street number and normalized street name, then independently verify returned `block` and `lot` against NJGIN. Address text alone is not sufficient.
3. Confirm whether the dataset is still maintained, how `date` is populated, how status values are defined, and whether historical records are complete.
4. Add deterministic ordering, bounded response size, caching, retry/backoff, and clear `unavailable` versus `no matching rows` states.
5. Render the result only in a specifically named **Jersey City zoning driveway/carport approvals** category. Do not merge it with complaints, inspections, or code violations.
6. Preserve ODC-BY attribution and the original dataset/source link on every displayed record.

### Other Jersey City catalog results reviewed

The public catalog contains a large asset collection, including parcel data, police service calls, and individual Historic Preservation Commission demolition-review documents. NJGIN already supplies parcel matching for Ownr; police calls are not building complaints; individual planning/commission documents are not a normalized complete demolition or inspection feed. Do not use these as substitutes for property condition history.

## Hillsborough Township — fourth manual municipality

- Open Data Portal: <https://hillsboroughnj.gov/government/open-dat-portal>
- Building Department permit/inspection information: <https://hillsboroughnj.gov/construction-page-list/235-permits>
- OPRA instructions: <https://hillsboroughnj.gov/news-announcements/2184-how-do-i-submit-an-opra-request>
- Online OPRA portal: <https://hillsboroughnj.gov/clerk-digital/240-opra-request-2>
- Township Clerk: `(908) 369-3535`.
- Building Department: `(908) 369-4313`, extensions `7165`, `7166`, `7204`, or `7164`.

The Township says the Building Department administers the Uniform Construction Code, issues residential/commercial/industrial permits, conducts inspections, issues approvals/certificates of occupancy, and may issue violation notices and penalties. It states that these activities are recorded, tabulated, and reported monthly to State DCA. This statement does not mean that Ownr can query individual property files from the monthly statewide feed.

The Open Data Portal is an index to selected resources and expressly warns that not all records are open datasets and that some require OPRA. No public historical property-address complaint, inspection, or code-violation API was verified for Hillsborough. Its links are therefore manual only.

The online OPRA route includes a commercial-purpose question. Visitors must answer it truthfully. Ownr must not preselect or misstate request purpose, submit OPRA requests, or represent that a request guarantees responsive records.

## NJDEP and EPA environmental data boundaries

### NJDEP DataMiner / Compliance and Enforcement reports

NJDEP publishes reports for regulated environmental sites, such as site visits, inspections, violations, incidents, and enforcement actions. The public material reviewed documents report portals and DataMiner, but no current supported external API contract with defined authentication, terms, rate limits, and property/facility identity matching was verified. Keep these links manual. Do not scrape or reverse-engineer DataMiner.

### EPA ECHO

EPA publishes query-only developer web services for ECHO, but EPA's About the Data page explicitly warns that ECHO is not designed for large-scale data transfers or robotic queries and reserves the right to disable programmed users. ECHO is also limited to regulated environmental programs and does not represent local housing/building complaints. Do not add an automated per-visitor ECHO query to Ownr. Consider only official bulk downloads or an explicitly approved use path after checking EPA's current guidance and data scope.

Environmental records must remain distinct from municipal housing-code records. A facility is not a property match by proximity. Any future facility association requires a verified facility address and stable facility/Program Interest identifier.

## Additional municipal source verification — Bayonne, East Orange, and Fort Lee

### Bayonne — Hudson County

- Code Enforcement Division ordinance announcement: <https://www.bayonnenj.org/News/View/12397/mayor-and-city-council-approve-ordinance-to-establish-a-division-of-code-enforcement>
- Code Enforcement Officer notice: <https://www.bayonnenj.org/Notices/View?id=1146>
- Building Department: <https://www.bayonnenj.org/Departments/building-department>
- City Clerk / OPRA: <https://www.bayonnenj.org/departments/city-clerk>
- OPRA request form: <https://www.bayonnenj.org/_Content/pdf/forms/opra.pdf>

The City approved an ordinance establishing a Division of Code Enforcement in August 2026. A later official notice describes residential/commercial property inspections, complaint investigation, warnings or summonses, and follow-up inspections. The announcement described the division as being established; current operating status and records custody should be confirmed. The Building Department describes Uniform Construction Code permitting and inspections. No public address-level historical case API or database was verified; these links are manual only.

### East Orange — Essex County

- Housing & Inspections: <https://www.eastorange-nj.gov/257/Housing-Inspections>
- Code Enforcement: <https://www.eastorange-nj.gov/253/Code-Enforcement>
- City Clerk: <https://www.eastorange-nj.gov/151/City-Clerk>
- OPRA request form: <https://www.eastorange-nj.gov/DocumentCenter/View/2739/Open-Public-Records-Act-Request-Form>

The City describes inspection-based Notices of Code Violations and possible summonses for uncorrected conditions, plus property-maintenance enforcement for residential, commercial, vacant, and abandoned premises. It publishes OPRA contacts and a request form. No public historical address-query API was verified; links remain manual only. Ownr must not imply that a notice or summons is a final adjudication or current condition.

### Fort Lee — Bergen County

- Building Department: <https://www.fortleenj.org/162/Building-Department/>
- Forms directory: <https://www.fortleenj.org/724/Forms>
- Borough Clerk OPRA Form Center: <https://www.fortleenj.org/FormCenter/Borough-Clerk-19/Open-Public-Records-Act-Request-For-102>

The Borough publishes construction permit guidance and licensed inspector contacts, including building, fire, electrical, plumbing, elevator, and code-enforcement roles. Its forms directory includes a rental Certificate of Compliance form and its Borough Clerk provides an OPRA request route. These are manual access paths, not a public historical address-level complaint, inspection, or violation dataset.

None of these three municipalities was found to expose a documented, licence-compatible public endpoint for arbitrary address-level historical complaints, inspections, violations, or enforcement. They are registry expansions only; no automated connector is added.

## Current coverage and next gate

- NJ municipality registry: `pilot_not_statewide`.
- Municipalities catalogued: Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, Fort Lee.
- Automated New Jersey sources remain NJGIN parcel matching and NJ DCA construction permits/certificates only.
- No municipal complaint, inspection, code-violation, or enforcement connector is added by this release. All seven local municipality entries remain manual-only and are excluded from automated counts.
- Next candidate implementation: validate the Jersey City zoning approvals API from the production server and exact NJGIN block/lot checks before integrating it as a separate approval category. This is only a supplemental permit-context feed; the broader priority remains a supported public/authorized municipal complaint, inspection, violation, and enforcement source.

## References

- Jersey City Open Data catalog: <https://data.jerseycitynj.gov/explore/>
- Jersey City Zoning Driveways and Carports dataset (ODC-BY): <https://data.jerseycitynj.gov/explore/assets/zoning-driveways-and-carports/>
- Huwise Explore API v2.1 reference: <https://help.opendatasoft.com/apis/ods-explore-v2/explore_v2.1.html>
- Hillsborough Open Data Portal: <https://hillsboroughnj.gov/government/open-dat-portal>
- Hillsborough Building Department: <https://hillsboroughnj.gov/construction-page-list/235-permits>
- Hillsborough OPRA instructions: <https://hillsboroughnj.gov/news-announcements/2184-how-do-i-submit-an-opra-request>
- EPA ECHO About the Data: <https://echo.epa.gov/resources/echo-data/about-the-data>
- EPA ECHO Web Services: <https://echo.epa.gov/tools/web-services>
