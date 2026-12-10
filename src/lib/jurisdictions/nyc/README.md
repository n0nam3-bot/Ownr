# NYC HPD connector

## Implemented lookup

`src/lib/jurisdictions/nyc/hpd.mjs` performs a live, read-only address lookup against four NYC Open Data Socrata resources:

| Dataset | ID | Role in Ownr | Publisher cadence |
|---|---|---|---|
| Multiple Dwelling Registrations | `tesw-yqqr` | Address-to-building and registration match | Monthly |
| Registration Contacts | `feu5-w2e2` | HPD-listed individual/corporate owner and other registration contacts | Monthly |
| Housing Maintenance Code Violations | `wvxf-dwi5` | Verified HPD violation records and source status | Daily |
| Housing Maintenance Code Complaints and Problems | `ygpa-z7cr` | Publicly reported housing problem records | Daily |

The connector begins with a conservative street-address parse, then joins the datasets only on publisher identifiers: `registrationid` and `buildingid`. It does not join on names or mailing addresses.

## Query boundaries

- The first release supports street-address lookup only. Owner-name, LLC-name, and parcel-only searches are not enabled.
- The initial property match is against HPD Multiple Dwelling Registrations, which cover residential buildings subject to HPD registration requirements. No match does not prove that a property is absent from other NYC data or has no public records.
- A building's latest `lastregistrationdate` value selects the registration row whose contacts are displayed. The connector also displays `registrationenddate`; HPD's data dictionary explains that an expiration date in the past means the registration is not current. Neither date is a legal determination of current title ownership.
- HPD's published contact values may use compact codes such as `IndividualOwner`, `CorporateOwner`, `JointOwner`, `Agent`, `HeadOfficer`, and `SiteManager`. Ownr normalizes these for display; Individual Owner, Corporate Owner, and Joint Owner are grouped as HPD-listed owner contacts. Agents, officers, shareholders, site managers, and lessees remain separate roles.
- The connector makes live read-only requests. It does not yet persist raw records, create a bulk snapshot, or generate cross-property owner portfolios.
- Result limits: 25 registration rows, up to 8 distinct buildings, 300 latest-registration contacts, 100 violation rows across the matched-building query, and 100 complaint-problem rows across the matched-building query.
- The condition counts are counts of rows returned within those limits, not lifetime totals for a property.
- If no building matches, child datasets are marked `not_queried`; an unavailable source is marked `unavailable`. Neither state is represented as zero records.
- Source IDs used in secondary SoQL `IN` clauses are validated as numeric identifiers before query construction.

## Data interpretation

HPD defines complaints as public reports of conditions; a complaint is not proof that a violation was issued. Violation records are separate. Violation classes A, B, C, and I retain HPD's own classification; Class I records can be administrative and should not be described as inspector-confirmed conditions. HPD describes an open violation as active on its records, but notes that the owner may or may not have physically corrected the condition; Ownr must not imply that an open record proves the condition remains present today.

Registration contact records do not independently prove current deed ownership or beneficial ownership. ACRIS research and state/corporate filings are separate future workstreams.

## Rate limiting and credentials

Public Socrata queries do not require an app token. If Ownr's Vercel outbound traffic reaches the shared rate limit, configure `NYC_OPEN_DATA_APP_TOKEN` as a server-only Vercel environment variable. Never expose it through a `NEXT_PUBLIC_*` variable.

## Verification status

Unit tests use mocked Socrata responses to verify parsing, identifier joins, status separation, BBL construction, and empty-result handling. The external live query has not yet been exercised from the deployed Ownr environment. Keep `nyc-hpd-open-data` at `in_progress` until live Vercel requests and a successful freshness/health check are verified.
