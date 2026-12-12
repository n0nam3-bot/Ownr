# New Jersey municipal source registry — 0.15.3

## Purpose and status

`data/sources/nj-municipal-registry.json` is a municipality-by-municipality catalogue of official local public-record access paths. The verified manual-access pilot currently covers **Hoboken and Jersey City (Hudson County), and Newark (Essex County)**. This is a three-municipality pilot, not a statewide directory and not an automated municipal records connector.

The New Jersey results page selects a municipality entry only when a returned NJGIN parcel supplies a municipality value that exactly matches a registry name or alias after conservative normalization. It does not infer a town from a loose address substring, ZIP code, geocoder prose, or the visitor-entered query. When NJGIN returns no parcel match, municipality-specific sources are not shown.

All sources in this registry are manual links or request routes. They do not populate Ownr's automated retrieval status, counts, complaint totals, or violation totals.

## Hoboken — Hudson County

### SDL citizen portal

Official information: <https://hobokennj.gov/sdl-portal>

The City describes the SDL Citizen platform as a route to report quality-of-life concerns, submit municipal requests/applications, track the visitor's own requests, check permit statuses, and search property information. An account is required to submit and track a complaint. The official page does not establish a public archive of historical complaints for arbitrary properties.

### Public records / OPRA

Official information: <https://www.hobokennj.gov/resources/access-public-records>

Request form: <https://hoboken.seamlessdocs.com/f/opra>

The City's page says requests can be submitted to the City Clerk in person or by mail, and scanned request forms may be emailed to `cityclerk@hobokennj.gov`. Fax: (201) 420-2085. This is a request mechanism, not a search API or historical property database.

## Jersey City — Hudson County

### Office of Code Compliance

Official page: <https://www.jerseycitynj.gov/cityhall/public_safety/prosecutor/officeofcodecompliance>

The City says this office enforces local ordinances and oversees inspections of residential, commercial, and open-space properties. It directs residents to the Resident Response Center (201-547-4900) or SeeClickFix for complaint intake. The department page is not a historical case-search feed.

### SeeClickFix public requests

Public request map: <https://seeclickfix.com/web_portal/PTzvqioTdUqpwQchKJx1dMyo/issues/map>

API documentation: <https://dev.seeclickfix.com/v2/issues/>

Public map entries are resident-submitted reports/service requests, not verified code violations, inspection findings, summonses, or enforcement outcomes.

**Automation gate:** SeeClickFix documents a Creative Commons Attribution-Noncommercial-Share Alike 3.0 United States data licence and asks anyone reusing more than occasional queries to contact the provider. Do not query, cache, bulk ingest, mirror, or display its API data in Ownr until the intended use/scale and licence are reviewed and the provider confirms the permitted arrangement. Ownr does not call this API.

### Historical and active permits and licenses

City department and public-search information: <https://www.jerseycitynj.gov/cityhall/HousingAndDevelopment>

Public portal: <https://jerseycitynj-energovpub.tylerhost.net/apps/selfservice>

The City states that the portal supports historical and active permits and licenses through Public Search without a customer account. These records are supporting permit/licensing context, not complaints, confirmed code violations, inspection findings, or proof that permitted work was completed.

## Newark — Essex County

### Division of Inspections & Enforcement — Code Enforcement

Official page: <https://www.newarknj.gov/544/Division-of-Inspections-Enforcement---Co>

The City describes the division as responsible for health, safety, and resilience of the built environment and services related to the statewide Fire Prevention and Building Code. Its official page lists Code Enforcement at 920 Mayor Kenneth A. Gibson Blvd, Room B1, Newark, NJ 07102; phone 973-733-3813; emergency phone 973-733-6471. This is a department/contact page, not a property-history search.

### City Clerk / OPRA

Official City Clerk page: <https://www.newarknj.gov/166/Office-of-the-City-Clerk>

OPRA request application: <https://main.govpilot.com/web/public/86f29bdf-a42_Open-Records-Request-City-of-Newark?id=1&pu=1&uid=7352&ust=NJ>

The official City Clerk page links to the City's Open Public Records Application. It is a records-request channel, not a searchable property-history database. The City Clerk is listed at City Hall, 920 Mayor Kenneth A. Gibson Blvd, Newark, NJ 07102; phone 973-733-4311.

## Statewide environmental-report reference — NJDEP

The official NJDEP Compliance and Enforcement reports page is <https://www.nj.gov/dep/enforcement/reports-list.html>; its DataMiner compliance/enforcement category is <https://njems.nj.gov/DataMiner/Search/SearchByCategory?catName=Compliance+and+Enforcement&getCategory=y&isExternal=y>.

NJDEP lists site visits, inspection reports, environmental incident reports, violations, and enforcement actions. The short-window enforcement and site-visit blotters describe the most recent 14 days; other DataMiner report categories have their own search and reporting rules. These records relate to NJDEP-regulated environmental sites and are not municipal housing-code complaints or a universal history for every property. See `NJDEP_ENVIRONMENTAL_SOURCE_ACCESS.md`.

This statewide portal is documented separately from the municipality-specific result panel. A future statewide UI must label its environmental scope and facility-identity limitations rather than place these records under an arbitrary town.

## Matching, presentation, and automation rules

- Municipality sources appear only for the exact municipality value on a returned NJGIN parcel, after the resolver's conservative name normalization.
- A nearby town, similar street name, ZIP code, geocoder description, or manually typed city fragment must not select a municipality record.
- Municipal source links and OPRA routes are manual references; they never appear as automated source rows or counts.
- Resident complaint submissions are reports/intake, not verified violations or inspection findings.
- Permit status/history does not prove work completion or inspection approval.
- The OPRA helper remains editable and visitor-submitted; Ownr does not transmit requests.
- Do not scrape authenticated portals, reverse-engineer undocumented endpoints, or infer no history from missing or unavailable records.
- Keep `registryStatus: pilot_not_statewide` until source coverage for New Jersey municipalities has been systematically verified.

## Criteria for further municipality integrations

Before adding another town or an automated connector, verify the official department, actual portal/API, record categories, historical-search ability, account/payment requirements, identifiers and matching semantics, geographic scope, refresh cadence/retention, licence/terms, attribution, rate limits, and how redactions/errors/no-record outcomes are represented. Automated ingestion requires documented public machine-readable access or written agency/provider authorization and must have its own source-specific schema and tests.
