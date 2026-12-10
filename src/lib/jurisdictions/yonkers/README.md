# Yonkers public records integration

## Live Ownr lookup

- `parcels.mjs` queries Westchester County GIS Municipal Tax Parcels, Yonkers layer 483, by normalized street address.
- The read-only lookup returns the parcel identifier (SBL/print key), situs address, municipality, ZIP, and property assessment class where available.
- The requested fields intentionally exclude owner name and owner mailing address; ownership research is deferred.
- The connector uses a 15-minute Next.js server fetch cache and a 12-second request timeout. It is marked `in_progress` until live Vercel requests and freshness are verified.
- New York State property class `411` is translated to `Apartments` using the official NYS Tax Department reference. Unknown class codes are not assigned guessed descriptions.

## Building-condition history limitation

- Yonkers' official Building Violations Registry points to the CitySquared public dashboard. The City's Housing Code Enforcement page accepts new complaints through a separate intake form.
- Ownr has not verified a documented public address-query API or downloadable complete history for CitySquared. Do not scrape the browser portal, reverse engineer private endpoints, or use third-party property reports as a substitute.
- Until a supported public feed, documented API, or authorized data export is confirmed, show the address-to-parcel match and link visitors to the City's official portal and registry page. The complaint intake form must be labeled as a way to file a new complaint, not to search historical complaints.
- The City says the registry is usually updated weekly and asks users to allow up to 21 business days for inspection data to appear. Display this limitation.
- A parcel match is not evidence that no violations or complaints exist. Missing inline history means the source is not integrated into Ownr, not that the building has a clean record.

## Official sources

- Westchester County GIS Yonkers parcel layer: https://giswww.westchestergov.com/ArcGIS/rest/services/MunicipalTaxParcels_Query/MapServer/483
- Yonkers Building Violations Registry: https://www.yonkersny.gov/225/Building-Violations-Registry
- Yonkers Housing Code Enforcement: https://www.yonkersny.gov/235/Housing-Code-Enforcement
- Yonkers assessment viewer information: https://www.yonkersny.gov/204/Assessment-Rolls-Information-Online-Prop
- Yonkers housing complaint intake: https://yonkers.seamlessdocs.com/ng/fa/HOUSINGCOMPLAINTFORM
- NYS property class reference: https://www.tax.ny.gov/research/property/assess/manuals/prclas.htm
