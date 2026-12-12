# Ownr

Ownr is a free, accountless public property-address research tool for New York City, Yonkers, and New Jersey. Its primary purpose is to help renters research complaints, violations, inspections, and enforcement while keeping permits and parcel classifications in separate supporting categories.

**Repository:** https://github.com/n0nam3-bot/Ownr
**Branch:** `main`
**Production domain:** https://own-r.vercel.app

## Current capabilities

- **NYC:** Read-only HPD housing complaints/violations and DOB complaints, civil penalties, safety violations, OATH/ECB summonses, property-use context, and separate DOB NOW/BIS permit and Certificate of Occupancy histories. Source and matching limits remain explicit.
- **Yonkers:** Read-only Westchester County parcel lookup, assessment-class context, and official City record links. Full address-level City complaint/violation history is not integrated.
- **New Jersey automated data:** NJGIN parcel matching and NJ DCA construction permit/certificate rows joined by exact MOD-IV/Treasury municipality code, block, and lot. This is not municipal complaint or inspection history; production verification remains pending.
- **New Jersey manual source access:** DCA Housing Inspection, Fire Safety, and Elevator Safety; an editable municipal OPRA request draft; and official local source links for Hoboken, Jersey City, Newark, Hillsborough Township, Bayonne, East Orange, and Fort Lee when the returned NJGIN parcel municipality matches exactly. These local sources are not automatically queried. Newark also publishes a Non-Compliant Landlord List with selected addresses and landlord-group aggregate metrics, plus a public address/name lookup for Retail Food Establishment health-inspection reports. Both are manual source links: Ownr does not assign landlord-group totals to a parcel or merge food-safety results into building-code history. Jersey City also publishes one narrow ODC-BY zoning driveway/carport dataset with a documented public API; it is linked for manual review, not yet queried by Ownr.
- **NJDEP:** The DataMiner/Compliance and Enforcement report portal is documented as a manual environmental-record research source. It covers NJDEP-regulated sites, not every property or local housing-code complaint. It is not queried by Ownr.

## Important data distinctions

A resident complaint or environmental incident report is not automatically a confirmed violation. Construction permits and Certificates of Occupancy are not inspection results. Property classes do not establish current occupancy, tenant identity, condition, or safety. Missing, capped, stale, redacted, unavailable, or unreturned records are not proof of zero history or a safe property.

New Jersey municipality-specific links are selected only from the municipality field on a returned NJGIN parcel, using exact normalized registry names/aliases. The current seven-town registry is a manual-access pilot, not statewide coverage. Do not scrape portals or reverse-engineer undocumented endpoints. See `HANDOFF.md` and the NJ architecture documents for limitations and automation gates.

## Stack and local development

- Next.js App Router, TypeScript, React, and Tailwind CSS.
- Vercel for full-stack hosting and API routes.
- NYC Open Data Socrata APIs for read-only HPD/DOB sources.
- NJGIN ArcGIS for New Jersey parcels and address geocoding.
- NJ DCA Socrata API for construction permit/certificate context.
- Photon/OpenStreetMap for secondary address suggestions.

Requirements: Node.js 22.14+ or 24+, npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Release continuity

The inspected raw `main` source snapshot has package version `0.15.4` and release marker `0.15.4-nj-municipal-registry-expansion-bayonne-east-orange-fort-lee`. The replacement 0.15.5 delta includes Newark's official Non-Compliant Landlord List and its public Retail Food Establishment Health Inspection Lookup as separate manual sources, and corrects stale continuity records. It does not add automated municipal retrieval. The current commit SHA, importer result, and Vercel deployment must be verified independently.
