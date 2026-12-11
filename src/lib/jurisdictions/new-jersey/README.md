# New Jersey parcel and construction-permit connector

## Implemented scope

`records.mjs` provides a server-side, read-only address search using:

1. NJGIN's statewide parcels/MOD-IV hosted feature service to locate the tax parcel by the actual situs field `PROP_LOC` and municipality `MUN_NAME`.
2. NJ DCA's public construction-permit Socrata dataset to retrieve permit/certificate rows joined by the four-digit MOD-IV/Treasury municipality code, exact block, and exact lot.

The route is exposed at `/new-jersey-search`. The shared search form sends addresses selected for New Jersey to that route. No third-party paid API or visitor account is used.

## Official sources

- NJGIN parcel page: https://www.nj.gov/njgin/edata/parcels/
- NJGIN feature layer: https://services2.arcgis.com/XVOqAjTOJ5P6ngMu/ArcGIS/rest/services/Parcels_Composite_NJ_WM/FeatureServer/0
- NJ DCA permit dataset: https://data.nj.gov/Reference-Data/NJ-Construction-Permit-Data/w9se-dmra
- Socrata API: https://data.nj.gov/resource/w9se-dmra.json
- NJ DCA Bureau of Housing Inspection: https://www.nj.gov/dca/codes/offices/housinginspection.shtml
- DCA Service Portal: https://serviceportal.dca.nj.gov/
- DCA BHI property search: https://serviceportal.dca.nj.gov/ultra-bhi-home/ultra-bhi-propertysearch/

## Address and parcel matching

- The user query must contain a building number, street, and municipality. A ZIP is optional and is not used for parcel matching. Both comma-separated and common free-form mobile entries are accepted, including `475 Grand Ave Palisades Park NJ`.
- The first ArcGIS query uses the municipality and situs address. If it does not return a verified match, the connector retries by situs street only and exact-filters the returned parcel municipality in application code. A match from another town is never substituted. The fallback is capped at 250 rows; municipality-scoped results are capped at 50.
- Address search uses `PROP_LOC`, the parcel's property-location field, and `MUN_NAME`. The NJGIN metadata identifies `PROP_LOC` as the parcel street address.
- Do not request or use `ST_ADDRESS`, `CITY_STATE`, or `ZIP5`: those fields describe owner mailing information, not the situs address. `OWNER_NAME` is omitted entirely in compliance with Daniel's Law redaction principles.
- The connector retains parcel identity and tax components (`CD_CODE`, `PCLBLOCK`, `PCLLOT`, `PCLQCODE`) needed for source traceability. `GIS_PIN` is preferred as the identifier because `PIN_NODUP` can contain the `XXXNLL` duplicate-PAMS-PIN marker.

## Permit join

- The NJGIN `CD_CODE` is the four-digit county/municipality MOD-IV code.
- The DCA dataset's `treasurycode` is explicitly the NJ Treasury municipality code used to link to the Treasury property-tax file. It is the join code.
- The DCA `comu` field is a separate DCA municipality code and is not used for parcel joins. It is retained only as part of DCA's record key with `recordid`.
- Permit joins use exact `treasurycode + block + lot` values. No fuzzy or numeric coercion is performed on block/lot identifiers.
- DCA does not publish a qualifier in this dataset. Where several parcel records share a tax lot (for example, condominium units), a joined permit is tax-lot context and cannot be assigned to an individual unit.
- Original status, status description, permit type, dates, permit number, and source identifiers are preserved.

## What this connector does not provide

- It does not retrieve building complaints, confirmed code violations, or inspection reports.
- DCA says its dataset has no property address, geocoding, owner names, or work descriptions.
- DCA states that the raw data may be incomplete or inaccurate, covers most but not all municipalities, is not reviewed for the most recent two months, updates monthly, and purges rows after 60 months.
- A missing parcel/permit match is not evidence that no permit, complaint, inspection, violation, or unsafe condition exists.
- The connector does not scrape the DCA Service Portal or other municipal websites.

## Related inspection and enforcement access

The DCA Bureau of Housing Inspection administers the Hotel and Multiple Dwelling Law for hotels and multiple dwellings generally containing three or more dwelling units, subject to statutory exemptions and local cooperative-program arrangements. The official portal describes access to properties on file, inspection reports, certificates, and judgments. It is linked from the Ownr result page but is not an automated source connector in this release; no supported public query API or bulk export has been verified.

New Jersey's Uniform Construction Code requires municipal enforcing agencies to maintain central property files by block and lot for properties with permit applications, permits, or enforcement actions. Those files can include applications, inspection reports, and relevant correspondence. This is the route for the next municipality-specific complaint/violation/inspection integrations, using lawful OPRA requests or a documented public data feed.

## Runtime and verification

- Parcel responses are cached for 15 minutes; DCA permit responses are cached for one hour.
- Both sources use a 12-second request timeout. A single retry is made for HTTP 429/502/503/504 responses; network failures and request timeouts are not blindly retried.
- The DCA query requests at most 150 permit rows ordered by permit date descending. A cap is reported as partial.
- The NJ result page renders 25 permits initially and adds 25 more on request. This is browser-render paging over the NJ DCA source response. The NYC HPD/DOB source-side pagination endpoint does not currently change NJ DCA retrieval semantics.
- The API is read-only and does not persist source rows to Neon.
- Unit tests use fixture responses. They validate parsing, escaping, the official join keys, source field minimization, status preservation, and failure/no-match semantics.
- Live production verification is pending the GitHub ZIP import and Vercel deployment. Keep NJGIN and DCA marked `in_progress` until real deployed searches validate representative addresses, source values, join coverage, cache behavior, and error handling.
