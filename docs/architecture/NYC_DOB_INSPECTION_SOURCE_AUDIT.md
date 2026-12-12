# NYC DOB Inspection Data — Bounded Source Audit

**Review date:** 2026-12-11
**Status:** Source audit only; neither dataset is integrated into Ownr by this document.
**Recommended order:** Complete DOB permit/C/O pagination first, then implement and test only the bounded source families below.

## Executive finding

A single comprehensive, released NYC DOB building-inspection history feed was not identified in this review. Two narrower official NYC Open Data feeds are viable candidates for later work: elevator-device compliance and boiler compliance filings. They describe different equipment populations and different record grains; they must not be combined into a generic “all building inspections” card.

NYC Open Data's Future Releases plan lists **Building Profiles: Inspections** with a planned date of **December 31, 2035**. That is a future-plan entry, not a currently available dataset contract; do not build against it or describe it as an existing feed. Recheck the live NYC Open Data Release Tracker before relying on any future dataset announcement.

## Candidate A — DOB NOW Elevator Safety Compliance

- **Official dataset:** `e5aq-a4j2` — [DOB NOW Elevator Safety Compliance](https://data.cityofnewyork.us/Housing-Development/DOB-NOW-Elevator-Safety-Compliance/e5aq-a4j2)
- **Publisher:** NYC Department of Buildings.
- **Published update frequency:** Daily. The dataset page reported an update on December 5, 2026 at review time.
- **Row grain:** One row per elevator device, not one row per building-wide inspection event.
- **Relevant published fields:** `device_number`, `device_type`, `device_status`, `status_date`, `equipment_type`, `periodic_report_year`, `cat1_report_year`, `cat1_latest_report_filed`, `cat5_latest_report_filed`, `periodic_latest_inspection`, and `bin`.
- **Matching:** Use only an independently verified seven-digit subject-building BIN. The published `house_number` and `street_name` fields are described as the building owner's address; do not use them for subject-property matching. Do not rely on filer/owner address data.
- **Interpretation limits:** The feed supplies device status and latest report/inspection dates. It is not a full event-by-event inspection history and does not provide a general building inspection outcome. Preserve the agency's device status verbatim. Do not convert a device status or an inspection date into a building-level “safe”, “unsafe”, passed, or failed conclusion.
- **Potential product treatment:** A separate, clearly labelled “Elevator devices and latest compliance dates” section, with one row per device and the official source link. Do not merge these device rows into HPD/DOB complaint or violation lists.

## Candidate B — DOB NOW: Safety Boiler

- **Official dataset:** `52dp-yji6` — [DOB NOW: Safety Boiler](https://data.cityofnewyork.us/Housing-Development/DOB-NOW-Safety-Boiler/52dp-yji6)
- **Publisher:** NYC Department of Buildings.
- **Published update frequency:** Daily. The dataset page reported an update on December 5, 2026 at review time.
- **Purpose and row grain:** Annual compliance filings for high- and low-pressure boilers. The tracking number is the row identifier; filings may include an initial report and subsequent reports for the same boiler/cycle.
- **Relevant published fields:** `tracking_number`, `bin_number`, `boiler_id`, `report_type`, `pressure_type`, `inspection_type`, `inspection_date`, `defects_exist`, and `report_status`.
- **Matching:** `bin_number` is the subject-building identifier. Treat it as a candidate BIN only after validating the returned value as the expected seven-digit BIN and confirming that the source data and live examples support the join. The field is published as numeric; do not invent a missing leading digit or pad a malformed value. If it cannot be validated, do not attach the filing to a building.
- **Privacy:** The dataset also publishes applicant and owner name/license fields. Do not select, store, log, expose, or display applicant/owner names or applicant license details. Use a minimal field allowlist.
- **Interpretation:** `inspection_type` distinguishes Internal and External inspections. `defects_exist` is the published indication of whether defects were found. `report_status` is the filing workflow status (for example, Pre-Filing, QA Review, Rejected, Accepted), not an inspection outcome. Do not infer that an Accepted filing means no defects or that the boiler is currently safe. Subsequent filings can relate to correction of earlier defects; preserve each source filing and its dates/statuses.
- **Potential product treatment:** A separate “Boiler compliance filings” section, with report type, inspection date/type, published defects indicator, filing status, and boiler identifier. Clearly state that filings do not provide a current building-wide safety certification.

## Planned general inspection feed

NYC Open Data's [Future Releases plan](https://data.cityofnewyork.us/widgets/k462-uqyk?mobile_redirect=true) lists DOB's “Building Profiles: Inspections” as a future daily dataset with a planned date of December 31, 2035 in the plan reviewed on 2026-12-11. Treat the date as a planning value, not a guarantee. The [NYC Open Data Release Tracker](https://data.cityofnewyork.us/City-Government/NYC-Open-Data-Release-Tracker/qj2z-ibhs) is the better place to check whether it has actually been released. Until a published dataset ID, schema, record grain, matching key, and update cadence are verified, it is not an Ownr integration candidate.

## Required source audit before implementation

1. Re-open each official dataset's current metadata and column dictionary immediately before coding. Confirm dataset ID, field names, row grain, source update date, update frequency, status vocabulary, and source URL.
2. Sample live rows for multiple boroughs and BINs. Verify that the data actually contains subject-building BIN values that match the expected seven-digit format. Do not rely only on the metadata description.
3. For elevator rows, confirm device-level uniqueness and understand whether periodic/CAT1/CAT5 dates are latest snapshots, filing dates, or inspection dates. Do not present a device row as a building-wide event.
4. For boiler rows, inspect the observed value domain for `defects_exist` and `report_status`; metadata definitions and actual values must agree before translating them. Preserve raw values if a safe plain-language translation is not fully supported.
5. Query only the minimum allowlisted columns. Exclude all owner/applicant names and license identifiers from boiler data; exclude owner/filer address fields from both matching and display.
6. Match only through a verified subject BIN. Never fall back to a respondent, applicant, owner, filer, or mailing address. Do not allow a client-supplied BIN to establish property identity.
7. Keep elevator-device records and boiler-filing records in separate result groups. Do not merge counts across datasets or claim a unique building-inspection total.
8. Preserve source status, last-updated date, original dates, original identifiers, raw statuses, missing values, and direct official links. An outage, unmatched BIN, or empty page is not proof of zero inspection history.
9. Add tests for BIN validation, privacy field exclusion, source-specific paging, duplicate filings/devices, partial outages, malformed values, and the distinction between inspection result and filing workflow status.
10. Do not add a building-level safety rating, “passed inspection” summary, or definitive safe/unsafe conclusion.

## Official references

- [DOB NOW Elevator Safety Compliance — NYC Open Data](https://data.cityofnewyork.us/Housing-Development/DOB-NOW-Elevator-Safety-Compliance/e5aq-a4j2)
- [DOB NOW: Safety Boiler — NYC Open Data](https://data.cityofnewyork.us/Housing-Development/DOB-NOW-Safety-Boiler/52dp-yji6)
- [NYC Open Data Future Releases](https://data.cityofnewyork.us/widgets/k462-uqyk?mobile_redirect=true)
- [NYC Open Data Release Tracker](https://data.cityofnewyork.us/City-Government/NYC-Open-Data-Release-Tracker/qj2z-ibhs)
