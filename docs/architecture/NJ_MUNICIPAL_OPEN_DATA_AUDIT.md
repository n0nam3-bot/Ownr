# New Jersey municipal open-data API audit — 0.15.4

**Review date:** 2026-12-12
**Status:** Source discovery and manual-access expansion; no new automated connector.

## Executive finding

New Jersey does not have a single verified statewide public address-level feed for municipal housing complaints, inspections, code violations, or enforcement. The current municipal registry remains a seven-municipality manual-access pilot: Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, and Fort Lee.

The strongest next machine-readable candidate found in this review is a narrow Jersey City Open Data dataset for approved zoning driveways and carports. The City portal exposes a documented Open Data API and the dataset is labelled ODC-BY, but Ownr has not yet validated live endpoint responses, property matching, record currency, or production rate-limit behaviour. It is therefore exposed as a manual source only in 0.15.4. It must not be described as a full permit, complaint, inspection, violation, or enforcement feed.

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

**Candidate only; not integrated in 0.15.4.** Before adding a server-side connector:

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
- Next candidate implementation: a narrowly scoped Jersey City zoning approvals connector, only after live API and exact NJGIN block/lot validation. The broader priority remains municipal complaint/inspection/violation integrations from documented public datasets or authorized feeds.

## References

- Jersey City Open Data catalog: <https://data.jerseycitynj.gov/explore/>
- Jersey City Zoning Driveways and Carports dataset (ODC-BY): <https://data.jerseycitynj.gov/explore/assets/zoning-driveways-and-carports/>
- Huwise Explore API v2.1 reference: <https://help.opendatasoft.com/apis/ods-explore-v2/explore_v2.1.html>
- Hillsborough Open Data Portal: <https://hillsboroughnj.gov/government/open-dat-portal>
- Hillsborough Building Department: <https://hillsboroughnj.gov/construction-page-list/235-permits>
- Hillsborough OPRA instructions: <https://hillsboroughnj.gov/news-announcements/2184-how-do-i-submit-an-opra-request>
- EPA ECHO About the Data: <https://echo.epa.gov/resources/echo-data/about-the-data>
- EPA ECHO Web Services: <https://echo.epa.gov/tools/web-services>
