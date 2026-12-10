# Source Inventory

The machine-readable inventory lives in `data/sources/catalog.json`. Some sources apply to more than one jurisdiction (for example, NY Department of State entity records apply to both NYC and Yonkers). The NYC HPD Open Data source has an on-demand address connector implemented and remains `in_progress` pending a live Vercel verification. No source has been marked `connected`; bulk ingestion and persistent snapshots are not active.

| Jurisdiction | Source | Data families | Material limitation |
|---|---|---|---|
| NYC | HPD Open Data | Live address matching through registrations, latest-registration contacts, violations, and complaints/problems | Socrata datasets: registrations `tesw-yqqr` (monthly), contacts `feu5-w2e2` (monthly), violations `wvxf-dwi5` (daily), complaints/problems `ygpa-z7cr` (daily). Registration contact codes such as `IndividualOwner`, `CorporateOwner`, and `JointOwner` are normalized for display; these roles are not independent proof of current title. Complaints are not proof of violations. Lookup is read-only and does not yet persist records. |
| NYC | HPD Online | Individual building profile | Official lookup; connector/API method still needs validation. |
| NYC | ACRIS | Recorded deeds, mortgages, land records | ACRIS covers Manhattan, Queens, Bronx, Brooklyn, not Staten Island; NYC DOF restricts high-volume automated access. |
| NYC | DOF Property Data | Assessment and tax information | Values are tax-year-specific and not interchangeable. |
| NY State (relevant to NYC and Yonkers) | Department of State | LLC/corporate filing records | Agent/service-of-process data is not necessarily ownership. |
| NJ | NJGIN Parcels and MOD-IV | Parcel GIS and property tax-list attributes | Owner names are redacted from hosted datasets/services under Daniel's Law; county data may not edge-match. |
| NJ | NJ Property Explorer | Parcel locator | Do not promise owner-name lookup where redacted. |
| NJ | NJ Business Records | LLC/corporate records | Entity records do not establish ownership of a parcel by themselves. |
| Yonkers | Assessment Rolls / Online Property Viewer | Assessment, property inventory, photos | Assessment data is not a deed/title record. |
| Yonkers | Building Violations Registry | Code enforcement | City says weekly updates; inspection data may take up to 21 business days. |
| Yonkers | Westchester Records Online | County land records | Registration may be required for document images. |

## NYC HPD connector implementation notes

- Code: `src/lib/jurisdictions/nyc/hpd.mjs`; address parser: `src/lib/jurisdictions/nyc/address-normalize.mjs`.
- Address lookup uses exact normalized house-number and street-name comparisons against the main, low, and high house-number fields, with common street-suffix variants and optional borough/ZIP filters.
- The selected registration row includes its source expiration date. HPD's published data dictionary says a past expiration date means the registration is not current; this is not a deed/title conclusion.
- Contacts are joined to the latest processed registration by `registrationid`; violations and complaint problems are joined by `buildingid`.
- `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.
- Connector status remains `in_progress` until live Vercel end-to-end requests and freshness behavior are verified.

## Sources to review before further connector work

- NYC HPD Open Data: https://www.nyc.gov/site/hpd/about/open-data.page
- NYC HPD Online: https://www.nyc.gov/site/hpd/about/hpd-online.page
- NYC ACRIS: https://www.nyc.gov/site/finance/property/acris.page
- NYC DOF property data: https://www.nyc.gov/site/finance/property/property-data-and-lot-information.page
- NY Department of State corporations: https://dos.ny.gov/corporations
- NJGIN parcels: https://www.nj.gov/njgin/edata/parcels/
- NJ business records: https://www.njportal.com/DOR/businessrecords/Default.aspx
- Yonkers assessment viewer: https://www.yonkersny.gov/204/Assessment-Rolls-Information-Online-Prop
- Yonkers violations registry: https://www.yonkersny.gov/225/Building-Violations-Registry
- Westchester Records Online: https://wro.westchesterclerk.com/Login/Login.aspx

## Status vocabulary

- `catalogued`: official source and limitation recorded; no ingestion claim.
- `in_progress`: connector work exists but has not passed full verification.
- `connected`: automated retrieval, normalization, tests, and successful freshness telemetry are verified.
- `blocked`: source or legal/technical restriction prevents current integration; official source links may still be provided.

Do not change a source to `connected` merely because a link opens or a one-time file download worked.
