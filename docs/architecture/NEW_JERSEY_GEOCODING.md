# New Jersey address resolution

## Primary suggestion source

Ownr uses NJGIN's official `NJ_Geocode` ArcGIS GeocodeServer Suggest operation for New Jersey address discovery:

- Service: `https://geo.nj.gov/arcgis/rest/services/Tasks/NJ_Geocode/GeocodeServer`
- Operation: `/suggest`
- Official NJGIN documentation: `https://www.nj.gov/njgin/edata/geocoding/`
- Official address-point dataset notes: `https://www.nj.gov/njgin/edata/addresses/`

NJGIN describes the service as statewide and supports address suggestions/autocomplete, find-address candidates, batch geocoding, reverse geocoding, and enriched results such as municipality, county, block and lot. The service is refreshed as source data is maintained; the NJGIN address-point dataset notes that subaddress completeness is still being expanded.

Photon/OpenStreetMap remains available for NYC and Yonkers address suggestions and as a secondary source. NJ provider failure must not suppress successful suggestions from the other provider; manual entry remains available.

## Matching and auto-routing

- An automatic-area query may route to New Jersey only when an NJ geocoder candidate matches both the leading street address and the locality included in the current query, or when the user explicitly selects New Jersey.
- Reject a candidate if its street/house number differs, the typed locality differs, or the query expressly identifies NYC, New York, or Yonkers without an NJ state marker.
- Do not use a stale suggestion from a previous input value. The client rechecks the suggestion against the current query before routing.
- Do not replace Palisades Park with Leonia or any other nearby municipality. A different town is a different property match.

## Unit and floor normalization

Public NJ parcel and construction-permit matching is at the parent-building/tax-lot level. NJ calls the shared cross-jurisdiction normalizer in `src/lib/geocoding/subaddress-normalize.mjs`. The same rules apply to NYC and Yonkers. It removes explicit `APT`, `APARTMENT`, `UNIT`, `STE`, `SUITE`, `ROOM`, `FL`, numeric `FLOOR`/`LEVEL`, ordinal-floor, named-floor, and `#` suffixes before looking up the parent building. Text after the subaddress marker is retained so municipality, borough, state, and ZIP remain available even when mobile autofill inserts the unit before those fields. See `SUBADDRESS_NORMALIZATION.md` for the shared contract.

The autocomplete result should show the canonical parent-building address. A parcel or permit match must not be described as an apartment-, floor-, or tenant-specific record because the NJ DCA permit dataset does not publish a unit qualifier.

## Verification boundary

The metadata and supported operations of NJ_Geocode were reviewed. The live Suggest response for `475 Grand Ave, Palisades Park` and the corresponding live parcel lookup must still be verified through the deployed Ownr/Vercel environment. A geocoder suggestion proves only that an address candidate exists; it does not prove that the parcel dataset or construction-permit feed returned a matched record.
