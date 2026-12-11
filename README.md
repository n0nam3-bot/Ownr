# Ownr

Ownr is a free public property-address research tool for New York City, Yonkers, and New Jersey. It prioritizes complaints, violations, inspections, and enforcement for renters while also identifying houses, multifamily buildings, mixed-use parcels, and commercial/industrial premises where official property-class sources support it.

**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Production domain:** https://own-r.vercel.app

## Current capabilities

- Search-as-you-type building-address suggestions for NYC and Yonkers through Photon and New Jersey through the official NJGIN geocoder with Photon fallback. Suggestions identify an address candidate; they do not establish that condition records exist.
- Manual address entry remains available if address suggestions are unavailable.
- NYC: read-only HPD housing complaints and violations, plus DOB complaints, civil penalties, safety violations, and OATH/ECB summonses. HPD is not a directory of every building; DOB address searches are separate.
- NYC: supplemental DCP PLUTO tax-lot context identifies one/two-family, multifamily, mixed-use, commercial/office, industrial, and other land-use categories where a borough or ZIP is available. It is not a business directory or condition-record source.
- NYC: DOB construction-permit and Certificate of Occupancy history now combines four separate DOB NOW/BIS sources. Address matching is borough-aware; current DOB NOW C/O records are joined only by verified BIN. Counts remain separate by source.
- NYC results explain complaints, violations, severity classes, and agency statuses in plain language. DOB complaints and enforcement appear in separate cards; DOB permits and Certificates of Occupancy have their own separate cards. These permit/C/O records are not violations or a comprehensive inspection history.
- NYC dates use `MM/DD/YYYY`; DOB record cards are sorted newest first. Bronx labels use source borough identifiers and validated fallbacks rather than generic postal-city text.
- Yonkers: read-only Westchester County parcel/address lookup with expanded NYS residential, apartment, lodging, and commercial assessment-class labels, plus official City and assessment links. Full address-level Yonkers complaint/violation history is not integrated into Ownr.
- New Jersey: implemented statewide NJGIN parcel lookup joined to NJ DCA construction-permit/certificate records by official MOD-IV/Treasury municipality code, tax block, and lot. MOD-IV classes distinguish residential, apartment, commercial, and industrial property where published. Production Vercel verification is pending.
- New Jersey results disclose that construction permits are not complaints, code violations, or inspection reports. NJ municipal complaint/violation history and automated DCA Bureau of Housing Inspection history are not integrated.
- The NJ DCA Bureau of Housing Inspection property search and municipal property-file/OPRA routes are linked for manual follow-up. These portals are not scraped or represented as automated feeds.
- Dates in public-record cards use `MM/DD/YYYY` formatting.

NJ DCA construction-permit data is raw and unaudited, covers most but not all municipalities, may lag review by two months, and purges rows after 60 months. It has no address, owner name, work description, or unit qualifier. A matched permit is tax-lot context, not a unit-level finding. NJGIN queries use the situs field `PROP_LOC` and exclude owner names and owner mailing-address fields under applicable privacy protections.

Address suggestions are best-effort geocoding, not verification that a building or housing-condition record exists. Apartment, unit, suite, room, and floor details are stripped from search input globally across NYC, Yonkers, and New Jersey so autofilled unit addresses resolve to the parent building; any apartment fields published on individual agency records remain preserved. The public Photon demo service has no availability guarantee and is intended for occasional use; a higher-traffic service should use a dedicated geocoder or self-host Photon. OpenStreetMap attribution is displayed beside the search field.

## Current release note

- Prepared release: `0.15.0-nyc-dob-permit-co-history`, building on 0.14.0 property-type coverage. Adds DOB NOW/BIS permit issuance and C/O histories that can surface for NYC houses and commercial premises even when HPD has no matched housing profile. It does not add business-entity or tenant identification, a violation finding, or comprehensive inspection history. Source matching/count/coverage limits remain explicit.

## Stack

- Next.js App Router, TypeScript, React, and Tailwind CSS.
- Vercel for full-stack hosting and API routes.
- NYC Open Data Socrata APIs for read-only HPD/DOB searches, DOB permits/C/Os, and NYC DCP PLUTO tax-lot context.
- NJGIN ArcGIS feature service for statewide parcel attributes.
- NJ DCA Socrata API for construction permits and certificates.
- OpenStreetMap address data through Photon for address suggestions.
- Neon is reserved for later durable storage and is not required by the current read-only search flow.

## Local development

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

## Access and data integrity

Core visitor searches and public-record results remain free, with no account requirement, subscription, paid report, or paywall. Do not repeat pricing/access claims in the user interface.
- A complaint is a report, not a verified violation.
- Permits, certificates, complaints, confirmed violations, and inspection records are distinct source categories.
- Plain-language descriptions are explanations, not replacements for official agency wording. Unknown codes must not be assigned invented meanings.
- An open violation status does not prove the condition remains today.
- Missing, capped, stale, or unavailable records are not evidence of zero history or a safe building.
- Keep agency names, record dates, status, source links, query caps, and coverage limitations visible.
- Owner names and owner mailing-address fields are excluded from NJGIN renter-search queries.
- Ownership, LLC, deed, and portfolio features are deferred.

## Hosting and ZIP updates

Host Ownr on Vercel, not GitHub Pages. GitHub Actions `import-zip.yml` only validates, extracts, and commits source ZIPs to `main`; Vercel Git integration deploys successful `main` commits. Upload ordinary delta ZIPs to `uploads/`. Do not include workflow files in ordinary updates.

Read `HANDOFF.md`, `DESIGN.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json` before continuing development.

## Large building histories

NYC HPD and DOB history cards initially display 25 newest source rows and request later pages directly from NYC Open Data only when visitors select Load more. HPD pages are scoped to the exact verified HPD Building ID; DOB pages preserve separate complaint, civil-penalty, safety-violation, and OATH/ECB datasets. Stable date/identifier ordering is applied before source limits. All-time counts are queried separately from visible pages; unavailable or capped aggregates are labeled unknown. Offset retrieval is conservatively bounded at 50,000 rows per source/building, so older source rows beyond that boundary remain available from the agency. The five-year view is a display filter, not a deletion or retention rule; older open, unresolved, unknown-status, and undated records remain visible.

New Jersey address parsing accepts common free-form mobile entries. Shared subaddress normalization is applied to all supported jurisdictions before geocoding and record search. Parcel matching verifies the exact municipality even when a street-only fallback is needed. DCA permits are ordered newest first and displayed in batches of 25.

## Architecture notes

- [NYC history pagination](docs/architecture/NYC_HISTORY_PAGINATION.md) documents source-side HPD/DOB pages, independent totals, ordering, and safety limits.
- [Property-type coverage](docs/architecture/PROPERTY_TYPE_COVERAGE.md) documents NYC PLUTO and NJ/NYS parcel classification semantics and limitations.
