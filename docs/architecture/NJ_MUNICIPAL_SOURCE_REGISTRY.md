# New Jersey municipal source registry — 0.15.2 pilot

## Purpose and status

`data/sources/nj-municipal-registry.json` is a municipality-by-municipality catalogue of official local public-record access paths. The initial verified entry is **Jersey City, Hudson County**. The registry is a limited pilot, not a statewide list and not an automated municipal records connector.

The New Jersey results page displays a municipality entry only when one of the returned NJGIN parcel records supplies a municipality value that exactly matches a registry name or alias after conservative normalization. It does not infer the town from a loose address substring, ZIP, geocoder prose, or a visitor-entered search string. If NJGIN returns no parcel match, the municipality-specific source panel is not shown; the general OPRA draft remains available with its existing verification warning.

## Jersey City sources

### Office of Code Compliance

Official page: <https://www.jerseycitynj.gov/cityhall/public_safety/prosecutor/officeofcodecompliance>

The City says the Office of Code Compliance enforces local ordinances and oversees inspections of residential, commercial, and open-space properties. The City directs residents to the Resident Response Center (201-547-4900) or SeeClickFix to report complaints. The Office page is a department-scope and complaint-intake reference, not a historical case-search feed.

### SeeClickFix public requests

Jersey City public request map: <https://seeclickfix.com/web_portal/PTzvqioTdUqpwQchKJx1dMyo/issues/map>

Public API documentation: <https://dev.seeclickfix.com/v2/issues/>

The City identifies SeeClickFix as a complaint-reporting route. Public map entries are resident-submitted reports/service requests. A report is not, by itself, an agency-verified violation, inspection outcome, summons, or enforcement finding. Preserve the difference between an allegation/report and a confirmed agency action.

**Automation gate:** SeeClickFix documents a Creative Commons Attribution-Noncommercial-Share Alike 3.0 United States data licence, requires attribution to SeeClickFix, and says anyone reusing more than occasional queries must contact the provider. The API also documents public issue retrieval and geography parameters, but those technical capabilities do not override the licence. Do not query, cache, bulk ingest, mirror, or display the API data in Ownr until the licence and intended use/scale have been reviewed and the provider has confirmed the permitted arrangement. The current application does not call the API.

### Historical and active permits and licenses

City department and public-search instructions: <https://www.jerseycitynj.gov/cityhall/HousingAndDevelopment>

Public portal: <https://jerseycitynj-energovpub.tylerhost.net/apps/selfservice>

The City states that the portal supports historical and active permits and licenses and that a visitor can use **Public Search** without creating a customer account. The City recommends trying shorter or alternate address forms because historic GIS/address variants may affect search results. These records are useful supporting permit/licensing context, not complaints, confirmed code violations, inspection findings, or proof that permitted work was completed.

## UI and source-state rules

- Municipal source panels are manual reference routes. They do not appear in the automated source retrieval status, result counts, complaint totals, or violation totals.
- The Jersey City panel appears only when a returned NJGIN parcel municipality matches the Jersey City registry entry. Multiple parcel candidates from the same town display the entry once.
- A neighbouring municipality or a similar street name must never receive Jersey City links.
- Resident-reported SeeClickFix requests remain reports/service requests. Do not relabel them as code violations or failed inspections.
- Public permits/licenses remain their own category; they do not establish that work was completed or that an inspection passed.
- The general municipal OPRA draft remains separate. It is editable and visitor-submitted; Ownr does not transmit an OPRA request.
- Registry status `pilot_not_statewide` must remain visible in documentation. Do not claim full New Jersey municipal coverage.

## Criteria for adding another municipality

Before adding an entry, verify the official municipality department responsible for each record family; the actual public portal or API URL; whether historical search is possible; required account/payment access; record categories and their legal/operational meaning; identifiers and address/parcel matching; jurisdiction and geographic coverage; update cadence and retention; terms, licence, attribution and rate limits; and how failures, redactions, and no-record outcomes are represented.

Add municipal portals as `manual_only` unless the source offers a documented public machine-readable feed and its terms permit Ownr's intended use. Do not scrape, automate browser interactions against, or reverse-engineer undocumented endpoints behind municipal systems.

## Criteria for promoting a source to automated retrieval

Only promote a source after one of the following is documented:

1. A public API/open dataset with terms that permit the intended use and request volume; or
2. An agency/provider-authorized feed with clear use, refresh, attribution, and retention terms.

Then validate the response schema, exact subject-property matching key, municipality boundary, source timestamps, status semantics, duplicates, paging limits, rate limits, caching, failure behavior, and representative live results. Store source provenance per record. Keep complaint/report, violation, inspection, enforcement action, permit, certificate, and judgment record types separate.

## Complementary sources outside this pilot

EPA ECHO is a separate official federal environmental-compliance source for regulated facilities. It can provide facility-level environmental permits, inspections, violations, and enforcement information within its program scope, but it is not a substitute for municipal housing/code complaints or all-property inspection history. Treat it as a separate future source family with its own facility matching and environmental-program limitations.
