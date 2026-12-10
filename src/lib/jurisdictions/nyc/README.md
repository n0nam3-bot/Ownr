# NYC HPD renter-search connector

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
