# Property Type Coverage

## Purpose

Ownr accepts property-address searches for residential houses, multifamily properties, mixed-use parcels, and commercial/industrial premises where public source coverage supports them. This is a property-use expansion, not a business-directory or ownership feature.

A property-use classification is supporting context. It is not a current occupancy record, a business-tenant identity, an inspection, a complaint, a violation, or proof that a premises is safe.

## NYC — Department of City Planning PLUTO

- Connector: `src/lib/jurisdictions/nyc/pluto.mjs`.
- Official dataset: NYC Primary Land Use Tax Lot Output (PLUTO), dataset `64uk-42ks`.
- Query: address, and where available, borough and ZIP; return only selected tax-lot/building fields required for property context.
- Classification: `landuse` values are translated using the published PLUTO land-use categories. Examples include one/two-family buildings, multifamily walk-up/elevator buildings, mixed residential/commercial, commercial/office, and industrial/manufacturing.
- Additional tax-lot context includes NYC building class, tax class, BBL, block/lot, residential and total units, year built, building count, and floor count where published.
- Owner-name fields are deliberately excluded from the query.
- The source is one row per tax lot (with dataset-specific condominium exceptions), not a building-per-unit or storefront registry. A tax lot may include multiple structures or uses. Unit/building facts must not be attributed to a specific apartment, storefront, business tenant, or floor.
- PLUTO is updated quarterly. Treat its assessment/use fields as periodically refreshed tax-lot context, not live occupancy.
- Do not run an ambiguous citywide address query without a borough or five-digit ZIP. The connector returns `locality_required` instead of risking a same-address match in another borough.
- PLUTO supplements DOB address-based complaints/enforcement. HPD continues to apply only within HPD's housing jurisdiction. A missing HPD building record is not proof that a house or business premises has no condition history.
- Status remains `in_progress` until live representative Vercel searches confirm response fields, address matching, caching, and source freshness.

## New York State assessment classifications — Yonkers

- Reference: NYS Department of Taxation and Finance property type classification codes.
- The existing Yonkers parcel connector supplies the local parcel's `PROPERTYCLASS` where published.
- Ownr translates verified statewide codes for common houses, apartments, lodging, restaurants, offices, retail, garages, and other commercial uses. Broad residential/commercial fallback labels are used only for recognized category ranges; unknown codes remain unknown.
- Westchester parcel matching remains a parcel lookup. Yonkers historical building complaints/violations remain linked to the official CitySquared portal until an authorized structured source is identified.
- The class is assessor-assigned property classification and can be supplemented by municipality-specific codes. It does not prove the current occupant or present use.

## New Jersey — MOD-IV property classes

- Reference: NJGIN Parcels and MOD-IV metadata, `PROP_CLASS`.
- Existing NJGIN parcel results carry the property class where published. Ownr translates codes including residential (`2`), commercial (`4A`), industrial (`4B`), and apartment (`4C`); vacant, farm, railroad, utility, and exempt classes remain separately described where mapped.
- Property class supports parcel categorization for houses and commercial/industrial premises. It does not identify the current business or tenant.
- NJ DCA construction permit/certificate history remains joined at municipality/block/lot level. It is not a complaint, confirmed code violation, or inspection feed. NJ DCA Bureau of Housing Inspection has a narrower statutory/program scope and is not a universal one/two-family or business-premises condition source.
- Municipal complaints, code violations, and inspection records remain unconnected statewide until documented feeds or lawful municipality-specific access are verified.

## Interpretation and UI rules

1. Label every classification as **tax-lot**, **parcel**, or **assessment** context and identify the source.
2. Never call a parcel a specific business or identify an occupant, tenant, franchise, operator, or owner from a property class.
3. Never use classification to infer rental status, number of independently rentable units, current occupancy, compliance, or safety.
4. Keep complaints, confirmed violations, permits, certificates, inspections, and assessment attributes in separate result families.
5. A missing classification or source failure is `unknown`/`unavailable`, never a zero-history or clean-property conclusion.
6. Keep NYC PLUTO searches constrained by an identified borough or ZIP; do not display ambiguous cross-borough matches.
7. Do not add owner-name or owner-mailing fields to NYC PLUTO or NJGIN renter-search queries. Respect Daniel's Law redactions in New Jersey.
8. Continue to defer business-entity, tenant, beneficial-owner, deed-party, and ownership-network searches. This release expands premises/property types only.

## Official references

- NYC DCP PLUTO: https://data.cityofnewyork.us/d/64uk-42ks
- NYS property type classification codes: https://www.tax.ny.gov/research/property/assess/manuals/prclas.htm
- NJGIN parcels/MOD-IV: https://www.nj.gov/njgin/edata/parcels/


## NYC DOB work and occupancy history — 0.15.0

DOB permits and Certificates of Occupancy can provide useful property-record context for one/two-family houses, multifamily buildings, mixed-use properties, and commercial premises that are not represented in HPD's housing jurisdiction. The new connector adds four separate DOB Open Data sources:

- DOB NOW: Build Approved Permits (`rbx6-tga4`).
- Legacy DOB BIS Permit Issuance (`ipu4-2q9a`).
- Legacy DOB BIS Certificates of Occupancy (`bs8b-p36w`), whose published coverage is July 12, 2012 through March 2021.
- Current DOB NOW Certificates of Occupancy (`pkdm-hqz6`), used for records since the DOB NOW C/O module began in March 2021.

Permit and C/O records are supporting history, not proof of current use, legal occupancy today, completed work, inspection pass, condition, or safety. They are displayed separately from complaints and violations. The approved-permits dataset excludes Electrical, Elevator, and Limited Alteration Application feeds. Current DOB NOW C/O matching uses a verified building BIN only; its street/house/ZIP fields describe a filer/owner address. These four datasets do not provide a comprehensive standalone inspection history.

The search invokes these permit/C/O checks for a valid borough-qualified NYC address even when no HPD building profile is matched, which extends supporting property-record coverage to one/two-family houses and business premises within DOB's published datasets. Current DOB NOW C/O matching still requires a trusted seven-digit BIN from HPD or this connector's own exact address-matched permit/legacy-C/O records; enforcement respondent addresses are not trusted BIN seeds. Production verification remains pending; a source catalog entry and automated test do not establish a live deployed connector.
