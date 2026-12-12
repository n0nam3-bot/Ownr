# NJDEP environmental inspection, incident, violation, and enforcement access

## Source owner and official entry points

- NJDEP Compliance and Enforcement reports: <https://www.nj.gov/dep/enforcement/reports-list.html>
- DataMiner compliance and enforcement category: <https://njems.nj.gov/DataMiner/Search/SearchByCategory?catName=Compliance+and+Enforcement&getCategory=y&isExternal=y>

NJDEP's official reports page links to site search, an enforcement blotter, a site-visit blotter, inspection reports, violations reports, environmental incident reports, enforcement-action reports, and report definitions.

## What these records mean

These sources concern sites, facilities, or persons regulated by NJDEP and environmental laws/permit conditions. They can add useful context for some commercial, industrial, institutional, and other regulated facilities. They are not a municipal building-code, landlord/tenant, housing-maintenance, or universal property-complaint database.

The enforcement blotter describes actions issued during the prior 14 days. The site-visit blotter describes DEP inspector site visits during the prior 14 days. Inspection, violation, incident, and enforcement-action report categories have their own filters, report windows, and record definitions; do not apply the 14-day wording to every category.

An environmental incident reported to NJDEP is a report/incident record. It is not automatically a substantiated violation, a building inspection finding, or proof that the subject building itself caused the event.

## Ownr access status

**Status: documented manual reference only.** The current Ownr NJ results do not call DataMiner, ingest its records, attach environmental findings to a parcel, or include these records in automated search counts. The portal is documented here as a research source pending validation of a supported machine-readable access method and its terms/rate limits.

Some DataMiner reports require a facility search, location/name lookup, or Program Interest (PI) identifier before the detailed report can be opened. Search prompts and record availability can vary by program and report. A portal result may refer to a regulated site or facility boundary rather than a single tax parcel.

## Identity and presentation safeguards

Before a future connector can attach a record to an Ownr result, it must independently verify the facility's published situs address and stable PI/site identifier. Do not attach a record based only on proximity, municipality, ZIP code, a facility/operator name, or a point that falls near the parcel. Do not use owner or respondent addresses as evidence of the subject property.

Keep environmental incidents, inspection/evaluation records, observed violations, notices, and enforcement actions as separate record types with their original agency dates and statuses. A reported incident is not a confirmed violation. An open enforcement status is not proof that a present-day condition remains.

## Automation gate

Do not scrape the portal or reverse-engineer undocumented requests. Before automation, verify an official public API, supported bulk export, or written NJDEP authorization; capture current documentation, terms, rate limits, identifiers, update cadence, historical retention, and field definitions; then test exact facility address/PI matching and partial/unavailable source states. Until those conditions are met, keep this source manual-only.
