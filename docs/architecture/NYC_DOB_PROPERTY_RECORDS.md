# NYC DOB Permits and Certificates of Occupancy

## Scope

Ownr 0.15.0 adds supporting NYC Department of Buildings permit-issuance and Certificate of Occupancy history for houses, multifamily, mixed-use, and commercial premises. These are separate from DOB complaints/enforcement and HPD housing-condition records.

## Sources and matching

| Source | Dataset | Record family | Subject-property match | Initial page |
|---|---|---|---|---:|
| DOB NOW: Build Approved Permits | `rbx6-tga4` | Construction permit | Exact borough + house number + street variants, or verified seven-digit BIN | 25 |
| DOB BIS Permit Issuance | `ipu4-2q9a` | Legacy BIS permit | Exact borough + house number + street variants, or verified seven-digit BIN | 25 |
| DOB BIS Certificate Of Occupancy | `bs8b-p36w` | Legacy C/O | Exact borough + house number + street variants, or verified seven-digit BIN | 25 |
| DOB NOW: Certificate of Occupancy | `pkdm-hqz6` | Current C/O | Verified seven-digit BIN only | 25 |

### DOB NOW approved permits (`rbx6-tga4`)

Select only filing/permit identifiers, subject house/street/borough, BIN, block/lot, work type/description, approval/issuance/expiration dates, and permit status. The official source describes this as approved construction permits in DOB NOW, excluding Electrical, Elevator, and Limited Alteration Application permits, which have separate datasets. The source is not a complete permit inventory.

### Legacy BIS permit issuance (`ipu4-2q9a`)

The source describes each row as a permit lifecycle record for one work type and is updated daily. It includes BIS-issued permits; the source description notes that most current permits are issued in DOB NOW. Select only subject-property borough, BIN, house number, street, block/lot, job/work/permit fields, filing/issuance/expiration dates, and statuses. Do not select licensee, owner, or representative identity/contact fields.

### Legacy BIS Certificates of Occupancy (`bs8b-p36w`)

The published dataset description says it contains Certificates of Occupancy issued from July 12, 2012 through March 2021. It contains subject residence/commercial property address, borough, BIN, block/lot, job type, application/filing status, certificate issue date, and issue type. It is not the current post-March-2021 DOB NOW C/O source.

### DOB NOW Certificates of Occupancy (`pkdm-hqz6`)

Use the subject Building Identification Number (`bin`) only. Do not query, select, filter, or display `house_no`, `street_name`, or `zip_code`; official metadata describes these as the building owner's address (not the subject property address). The connector therefore queries this dataset only when a verified seven-digit BIN is available from the HPD matched-building index or from an exact borough + house-number + street match in this connector's own DOB NOW permit, BIS permit, or legacy BIS C/O rows. BINs from DOB complaints, violations, civil penalties, and OATH/ECB respondent records are not accepted as property identity evidence.

## Query and display behavior

- Requests are read-only Socrata queries, cached for ten minutes, and use the optional server-only `NYC_OPEN_DATA_APP_TOKEN`.
- Each source is queried separately for its newest 25 rows and its own `count(*)` total. Stable `$order` is applied at the source before `$limit`.
- A source row is post-checked against the exact query borough/house/street or verified BIN. A matching street/house in a different borough is rejected.
- Current DOB NOW C/O is searched only by a verified seven-digit BIN. A BIN can come from an HPD matched-building row or from this connector's own exact address-matched permit/legacy-C/O rows. DOB complaint/enforcement/OATH respondent rows never seed the C/O lookup. Filer/owner street/house/ZIP fields are intentionally not used.
- The connector is invoked when the borough-qualified NYC search succeeds even when HPD returns no matching building. This allows houses and commercial premises outside HPD's housing directory to receive independently address-matched DOB permit and legacy C/O history.
- Permit and C/O records are shown in separate cards, apart from DOB complaint and enforcement cards. The UI shows per-source counts; it does not sum counts or deduplicate source records as unique events.
- The service calls this connector for a valid borough-qualified NYC address even when HPD returns no matched housing-building profile. This is important for one/two-family houses and business premises outside HPD's housing directory; DOB's own address-bearing property feeds must still exact-match borough, house number, and street.
- A data-query failure leaves that source unavailable even if its count request succeeds. A count-query failure leaves the loaded records visible but the all-time count unknown. Other source results are preserved.
- Transient HTTP 429/502/503/504 responses are retried once. Timeouts are not retried.
- Each source returns at most 25 initial rows. Full records are available through the source links; this release does not add source-side page retrieval for these four permit/C/O sources yet.

## Interpretation limits

- A permit record does not prove the work was completed, passed an inspection, complied with every requirement, or is free of defects.
- A Certificate of Occupancy is an agency occupancy document and a snapshot of the legal use/occupancy approvals represented by that source record; it is not a current safety certification or proof of current actual occupancy.
- DOB NOW and BIS records can be related to the same project or represent separate lifecycle records. Ownr preserves source provenance and does not silently merge them.
- These sources are not a comprehensive standalone inspection-history feed. DOB complaint records may contain an inspection date where DOB published one; a complaint date or permit issue date must not be presented as an inspection result.
- No owner, applicant, tenant, business-operator, or legal-entity fields are requested or displayed.
- Connector status remains `in_progress` until Vercel production queries confirm actual response fields, borough/address/BIN matching, counts, caching, source freshness, and partial-failure handling.

## Official source pages

- DOB NOW: Build Approved Permits: https://data.cityofnewyork.us/d/rbx6-tga4
- DOB BIS Permit Issuance: https://data.cityofnewyork.us/d/ipu4-2q9a
- DOB BIS Certificates of Occupancy: https://data.cityofnewyork.us/d/bs8b-p36w
- DOB NOW Certificates of Occupancy: https://data.cityofnewyork.us/d/pkdm-hqz6
- NYC DOB Building Applications and Permits: https://www.nyc.gov/site/buildings/property-or-business-owner/building-applications-permits.page
- NYC DOB Find Building Data: https://www.nyc.gov/site/buildings/property-or-business-owner/find-building-data.page
