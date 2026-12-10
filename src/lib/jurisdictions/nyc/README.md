# NYC renter-search connectors

## Active sources and matching

`src/lib/jurisdictions/nyc/hpd.mjs` performs live, read-only address lookups against three NYC Open Data Socrata resources:

| Dataset | ID | Role in Ownr | Publisher cadence |
|---|---|---|---|
| Buildings Subject to HPD Jurisdiction | `kj4p-ruqc` | Main address-to-building index and property identifiers | Monthly |
| Housing Maintenance Code Violations | `wvxf-dwi5` | HPD-issued housing-code violations, classes, status and inspection dates | Daily |
| Housing Maintenance Code Complaints and Problems | `ygpa-z7cr` | Publicly reported condition problems, complaint IDs and received dates | Daily |

The building index covers buildings HPD has required to register, litigated, received a complaint about, initiated specified emergency work for, or added to the Alternative Enforcement Program. It is broader than the multiple-dwelling registration file, but it is not a directory of every NYC building.

Address matching starts with exact normalized house-number and street-name comparisons against the building index, including main/low/high number fields, common suffix variants, and optional borough/ZIP filters. If the monthly building index has no match or is unavailable, Ownr also searches violations and complaints directly by address. Condition records are otherwise joined to buildings through their publisher IDs (`buildingid` and `building_id`); names and mailing addresses are not used as join keys.

## Renter-first scope

The first live visitor search focuses on complaints and violations. It does not query multiple-dwelling registration or contact datasets. Ownership, LLC, deed, portfolio, and contact research are deliberately deferred. Parcel/building identifiers from the building index are shown as secondary details.

## Query boundaries

- Street-address search is the only live Ownr query mode. Owner-name, LLC-name, and parcel-only searches are not enabled.
- Up to 8 distinct HPD building IDs are returned for one address; a query reaching the source cap is disclosed.
- Each condition dataset is limited to 5,000 returned records per address lookup. This is a response cap, not a lifetime count.
- Direct-address fallback may return fewer parcel/building details when the monthly building index has not caught up.
- Source IDs used in secondary SoQL `IN` clauses are validated as numeric identifiers before query construction.
- No raw records are persisted into Neon and no bulk ingestion is active.

## Data interpretation

HPD complaints are public reports of conditions; a complaint is not proof that a violation was issued. The complaints/problems dataset has one row per reported problem, and a complaint may contain multiple problem rows. Ownr reports distinct complaint IDs separately from problem-row counts.

HPD violation classes are A (non-hazardous), B (hazardous), C (immediately hazardous), and I (information orders). Class I should not be described as an inspector-confirmed hazard. An open violation is active on HPD's records, but HPD notes that the owner may or may not have physically corrected the condition. Ownr also shows HPD's `rentimpairing` yes/no flag where available. HPD defines a rent-impairing condition as one that constitutes, or if not promptly corrected will constitute, a fire hazard or serious threat to occupants. The flag is preserved as an HPD source attribute, not an independent current-condition assessment. Ownr does not assign a safe/unsafe grade.

## Rate limiting and credentials

Public Socrata queries do not require an app token. If Ownr's Vercel outbound traffic reaches the shared rate limit, configure `NYC_OPEN_DATA_APP_TOKEN` as a server-only Vercel environment variable. It is optional and must never be exposed through a `NEXT_PUBLIC_*` variable. Condition query responses are cached by the Next.js server fetch cache for ten minutes.

## Verification status

Unit tests use mocked Socrata responses to verify address parsing, building-index joins, direct address fallback, complaint grouping, hazard classes, caps, and source failures. The external live query has not yet been exercised from the deployed Ownr environment. Keep `nyc-hpd-open-data` at `in_progress` until live Vercel requests and data freshness have been verified.


## Supplemental NYC DOB complaints and enforcement

`src/lib/jurisdictions/nyc/dob.mjs` performs live, read-only searches against four NYC Department of Buildings datasets:

| Dataset | ID | Record meaning | Publisher cadence |
|---|---|---|---|
| DOB Complaints Received | `eabe-havv` | Complaints received by DOB, including reports originating from 311 or entered by DOB staff | Daily |
| DOB Violations | `3h2n-5cm9` | Older civil penalties issued in the Buildings Information System (BIS) | Weekdays |
| DOB Safety Violations | `855j-jady` | Newer civil penalties issued or payable in DOB NOW | Daily |
| DOB ECB Violations | `6bgk-3dad` | DOB summonses adjudicated by OATH/ECB | Weekdays |

The connector matches HPD-linked BIN values when available and also includes exact normalized house-number/street matching for DOB complaints, older BIS violations, and DOB NOW safety violations, whose schemas publish the subject building address. ZIP is applied only where that dataset publishes a ZIP field. ECB summonses are associated with the subject building only through an HPD-linked BIN. The ECB dataset's respondent address fields identify a cited party and are not assumed to be the subject building address; without an HPD BIN the ECB source is marked `not_searched`. The query limit is 750 rows per dataset for one address search; results are cached for ten minutes. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.

DOB complaints are reports, not proof that the agency substantiated a condition. The complaint feed includes reports from 311 and staff-entered complaints. Legacy civil penalties, newer DOB NOW safety violations, and OATH/ECB summonses remain separate in the UI; their statuses are not translated into an HPD open/closed classification. NYC Open Data notes possible overlap between older BIS and newer DOB NOW civil-penalty feeds, so Ownr does not sum those records as unique violations.

All DOB records and source statuses remain separate from HPD's housing-maintenance violations and complaints. A missing row does not prove that no agency record exists. The DOB connector remains `in_progress` until deployed Vercel queries and representative BIN/address matches are verified.
