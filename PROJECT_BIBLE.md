# Ownr Project Bible

## Product identity
- **Name:** Ownr.
- **Positioning:** Public property-address record lookup for residential houses, multifamily buildings, mixed-use parcels, and commercial/industrial premises in New York City, Yonkers, and New Jersey where official sources support it.
- **Primary audience:** People researching a property address. Renter-focused complaints, violations, inspections, and enforcement remain the primary purpose; property-use context also helps identify houses and business premises.
- **Primary feature:** Address-based public-record history with complaints and violations more prominent than parcel/permit context or ownership information.
- **Access policy:** Core searches and public-record results remain free and usable without accounts or paywalls. Do not introduce paid API/data services or visitor billing without explicit approval.

## Non-negotiable trust principles
- Source provenance is a first-class data model, not a citation added after the fact.
- Complaints/reports and agency-issued violations must remain distinct.
- HPD complaint problems are row-based: one complaint can contain multiple problem rows. Count distinct complaint IDs separately from problem rows.
- Preserve source statuses, dates, descriptions, and record types. An open source violation is active in the agency record; it does not prove the physical condition remains today.
- HPD classes retain their official meaning: Class A non-hazardous, Class B hazardous, Class C immediately hazardous, and Class I an order/information notice, including repair or repair/vacate orders. Explain Class C correction timing by condition; never invent a universal deadline.
- When supplied by HPD, show `RentImpairing` as a serious fire/life/health/safety designation. It is not a live inspection, does not prove the condition remains today, and is not by itself permission to stop paying rent.
- Never create a pass/fail, safe/unsafe, landlord, or opaque building score from incomplete public records.
- Missing, stale, capped, redacted, or inaccessible information is shown as such, never as zero or as evidence that a property is safe.
- Keep the source agency and link visible for each record category.

## Property-type and business-premises scope
- Ownr supports address-based property searches for houses, multifamily buildings, mixed-use parcels, and commercial/industrial premises when official parcel or assessment sources publish a usable classification.
- NYC uses DCP PLUTO tax-lot land-use/building context; Yonkers uses Westchester parcel PROPERTYCLASS translated with NYS assessment codes; New Jersey uses NJGIN MOD-IV `PROP_CLASS`.
- Classifications are parcel/tax-lot assessment context, not current occupancy, a business or tenant identity, a rental-unit determination, an inspection, a complaint, a violation, or proof of safety.
- NYC PLUTO is generally one row per tax lot, can aggregate multiple structures/uses, and updates quarterly. Queries require borough or ZIP to avoid cross-borough address ambiguity. Owner-name and owner-address fields are excluded.
- NYC HPD applies only within HPD's housing jurisdiction; DOB address-based complaint/enforcement sources are separate and may cover more property types. Do not treat a missing HPD building profile as a no-history result.
- NJ DCA permits/certificates are construction-history context and not complaints/violations. NJ BHI has a narrower hotels/multiple-dwelling program scope; no statewide municipal complaint feed is claimed. Yonkers City complaint/violation history remains portal-linked only.
- Business-property coverage means classifying the premises as commercial/office/restaurant/retail/industrial where a public source supports it. Business-directory, current tenant, legal-entity, and ownership research remain deferred.

## Address discovery and geographic coverage
- NYC and Yonkers suggestions continue through Photon/OpenStreetMap. New Jersey uses the official NJGIN `NJ_Geocode` Suggest service as a primary provider, with Photon as a secondary source.
- NJ_Geocode supports statewide address suggestions/autocomplete and address matching enriched with municipality, county, and parcel block/lot data. Its underlying address-point dataset is updated periodically and subaddress completeness is still being expanded.
- Automatic NJ routing requires a current street-and-locality match from the official NJ suggestion provider. Do not route an NYC/Yonkers query to NJ based solely on a similar street name.
- A shared subaddress normalizer strips explicit apartment, unit, suite, room, floor, level, ordinal-floor, named-floor, and hash-unit markers before geocoding and search across NYC, Yonkers, and New Jersey. It preserves locality, municipality, state, and ZIP text that follows the marker. Suggestions present the parent building address.
- Parcel and DCA permit data are building/tax-lot level, not apartment/floor level. Explain that limitation wherever relevant.
- Suggestions are best-effort, limited to building-address results, debounced, cancellable, cached, filtered by selected jurisdiction, and attributed to the provider. Show loading during debounce/fetch; do not flash a false no-results state before a request completes. Manual entry must remain available.
- **Area reset behavior (0.15.1):** Clearing the current address returns the selector to automatic area detection immediately. Typing the replacement address keeps automatic mode so the new address can be inferred. Correcting a still-populated address keeps a manually selected area. Changing an autocomplete-selected address continues to restore automatic mode.
- The public Photon demo server has no availability guarantee and is for occasional use. Evaluate a dedicated geocoding service or self-hosting before high-volume production use.

## NYC source and matching rules
- HPD search starts with Buildings Subject to HPD Jurisdiction (`kj4p-ruqc`), joins housing-code violations (`wvxf-dwi5`) and complaint problems (`ygpa-z7cr`) by HPD Building ID, and falls back to daily condition datasets by address if the monthly building index misses or is unavailable.
- HPD's building index is broader than multiple-dwelling registrations but is not a directory of every NYC building. Do not query registration or contact datasets for the renter-search path.
- DOB complaints (`eabe-havv`), older BIS civil penalties (`3h2n-5cm9`), DOB NOW safety violations (`855j-jady`), and OATH/ECB summonses (`6bgk-3dad`) are distinct record families with different status meanings and possible overlap.
- DOB complaints, older violations, and safety violations may use a published subject-building address. ECB summonses are matched only through an HPD-linked subject-building BIN; respondent addresses identify cited parties, not necessarily the property.
- Normalize dates from source formats to `MM/DD/YYYY`; sort using the same parsed date, newest first. Keep all DOB complaints in one full-width card and DOB enforcement records in a separate full-width card. Available descriptions and relevant fields remain visible inline.
- Display NYC boroughs using documented HPD numeric `boroid` first: 1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island. Use explicit borough/district/county values next and validated ZIP inference only as fallback. Generic `NEW YORK` is not sufficient to infer Manhattan; display “Borough not confirmed” where appropriate.

## Yonkers rules
- `src/lib/jurisdictions/yonkers/parcels.mjs` performs a read-only address lookup against Westchester County's Yonkers Tax Parcels feature layer 483.
- Return parcel identifier, situs address, apartment/unit field, municipality, ZIP, state, and property-class code where published. `OWNERNAME` and `OWNERADDRESS` are excluded from query fields and output.
- Translate verified NYS assessment classes for common residential, apartment, lodging, and commercial uses through the shared class helper. Unknown or municipality-specific codes remain untranslated; property class is not a unit count, occupancy, tenant identity, inspection, or safety status.
- Parcel information is general reference, not a survey, deed/title determination, building inspection, or safety assessment.
- Link to the official CitySquared Building Violations Registry, Housing & Buildings, complaint intake, assessment viewer, and Westchester parcel map. The complaint intake form is for filing a new complaint, not retrieving historical reports.
- No documented public address-query API or complete supported export for CitySquared building complaints/violations has been verified. Do not scrape or reverse-engineer its portal. The registry is usually updated weekly; inspection information may take up to 21 business days.
- Keep Yonkers as parcel lookup / official portal access only. Do not classify it as a live condition-record jurisdiction until a documented source and live verification support that claim.

## New Jersey parcel, permits, and condition-record access
- `src/lib/jurisdictions/new-jersey/records.mjs` queries NJGIN statewide parcels using only the property situs (`PROP_LOC`) and municipality (`MUN_NAME`). Never query or display owner mailing fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names. Respect Daniel's Law redactions.
- DCA construction-permit rows are joined using exact `treasurycode + block + lot`, where NJGIN `CD_CODE` is the four-digit MOD-IV municipality code. DCA `comu` is a separate DCA municipality code and is not a join key. Preserve zero-padding and text identifiers.
- Prefer `GIS_PIN` for parcel identity. `PIN_NODUP` can contain `XXXNLL` for a duplicated PAMS PIN and must not be treated as a unique parcel ID in that case.
- DCA has no situs address, owner name, work description, or unit qualifier. A joined permit is tax-lot context, not proof of work in a particular apartment/condo unit. The dataset is raw/unaudited, covers most but not all municipalities, may lag two months before review, and purges rows after 60 months.
- Construction permits/certificates are not complaints, code violations, or inspection reports. An empty or unavailable result is not a clean-record finding.
- `src/app/new-jersey-search/page.tsx` provides manual official access to DCA Bureau of Housing Inspection, DCA Fire Safety, and DCA Elevator Safety. They are manually visited source paths only; they are not queried by Ownr, do not contribute automated source counts, and must not be described as a complete condition history.
- BHI's program includes hotels and multiple dwellings generally containing three or more units, subject to statutory exclusions and cooperative local arrangements. Do not generalize it to every house or apartment.
- DCA Fire Safety portal workflows support BFCE property/registration and inspection administration, but do not prove that all local fire official inspections or all enforcement records are publicly searchable.
- DCA registers elevator devices statewide, but municipal elevator-subcode jurisdiction may belong to the State, a local official, or a third party. DCA conducts cyclical and acceptance inspections where the State has jurisdiction; a device-registration lookup is not a complete building history.
- NJ construction-code rule N.J.A.C. 5:23-4.5(a) requires central municipal construction-enforcement property files by block and lot for properties with a permit issued/requested or municipal enforcing-agency action. These files include relevant inspection reports and correspondence for permit or certificate applications; this is not a guarantee that every complaint or other department record is included.
- `src/lib/jurisdictions/new-jersey/opra-request.mjs` creates an editable OPRA request draft using the searched address and NJGIN parcel identifiers where available. It does not transmit a request. Visitors must verify the correct parcel and submit to the appropriate local custodian; redactions, exemptions, fees, and records retention may apply.
- `data/sources/new-jersey.json` catalogues BHI, Fire Safety, Elevator Safety, and municipal condition files with `integrationStatus: "catalogued"`. Catalogued means documented/manual access, not automated search. Do not scrape or reverse-engineer portals.
- Prepared 0.15.2 adds `data/sources/nj-municipal-registry.json` and a Jersey City-specific results panel selected only from the municipality value on a returned NJGIN parcel. It exposes the official Code Compliance page, SeeClickFix resident-request map, and public permits/licensing search as manual access routes. No municipal record feed is automatically queried.
- The Jersey City SeeClickFix API is not enabled. Its published data licence is CC BY-NC-SA 3.0 US and provider guidance requires contact for reuse beyond occasional queries. Review intended use/scale and obtain provider confirmation before any automated Ownr query. Public resident requests remain reports, not verified violations or inspection outcomes.
- Extend the source registry municipality-by-municipality. Promote a source to an automated connector only after documented public API/open-data terms or agency-authorized access are confirmed. Keep complaints, inspections, issued violations/orders, permits, certificates, and judgments as distinct record categories.

## Secondary ownership principles
- Registered contacts, agents, deed parties, assessed owners, and beneficial owners are separate concepts.
- A relationship graph must explain each evidence edge. Address similarity and shared registered-agent details are discovery signals only, never proof of ownership.
- Historical records retain their effective dates and original status. Ownership, LLC/entity networks, deeds, portfolio maps, and monitoring remain deferred until renter-focused history is dependable.

## Interface principles
- One primary task on the homepage: search for a building address.
- Use a compact sans-serif interface, white/neutral surfaces, restrained archival-blue accent, plain separators, fine rules, and record-led layouts.
- No promotional feature grids, testimonials, repeated “free” claims, redundant help copy, decorative animation, gradients, glowing decorations, or excessive shadows/rounding.
- Show loading immediately during autocomplete debounce/fetch and search navigation. Disable submission while pending and block rapid duplicate submits. The area selector must filter suggestions, not merely alter the result route.
- Preserve every route, query parameter, data call, record field, source link, and interactive control when changing presentation. Read `DESIGN.md` before visitor-facing UI work.

## Technical baseline
- Next.js App Router, TypeScript, React, and Tailwind CSS.
- Vercel is the selected hosting platform. Production is reported at `https://own-r.vercel.app`; verify deployment and health after each imported change.
- GitHub Actions only imports ZIP updates and commits to `main`; it does not publish the website. Vercel Git integration handles deployment.
- Jurisdiction-specific source adapters feed normalized search contracts, but their source record types and UI renderers must remain jurisdiction-specific.
- NYC HPD Socrata requests are cached for ten minutes. `NYC_OPEN_DATA_APP_TOKEN` is optional and server-only.
- Neon PostgreSQL is planned for durable ingestion after core public-search coverage is reliable. MapLibre is planned after geospatial sources are integrated.

## Inspected base — 0.15.1 NJ official condition-record access and address-area reset
- The inspected raw `main` package and application release marker both show 0.15.1. The previous `LAST_DELIVERY.json` still labels that package prepared/not imported/deployed, so importer history and production deployment remain unverified in this workspace.
- Queries DOB NOW approved permits, legacy BIS permits, legacy BIS Certificates of Occupancy, and current DOB NOW Certificates of Occupancy as separate source families. This supports property-record context for houses and business premises even where HPD has no housing-building profile.
- Current DOB NOW C/O uses a verified seven-digit subject BIN only. BINs may be seeded by HPD matched-building records or this connector's own exact-address-matched permit/legacy-C/O rows; no DOB complaint, enforcement, civil penalty, or OATH/ECB respondent record may seed subject property identity.
- Permits and C/Os remain separate from complaints, violations, and inspections. This release has not added the separately excluded electrical, elevator, or limited alteration permit feeds, nor comprehensive DOB inspection history.
- NYC DCP PLUTO supplies address-to-tax-lot context for land-use categories, NYC building class, tax class, BBL/block/lot, and selected unit/building facts. PLUTO queries exclude owner fields and require borough or ZIP.
- Shared NJ MOD-IV, NYS assessment, and NYC PLUTO code descriptions cover residential houses, apartments, mixed-use, commercial/office, retail/restaurant, industrial, and other mapped categories.
- Permit and C/O counts remain separate. Permits are not evidence of completed work or inspection; C/Os are not current safety certifications. The four feeds do not provide comprehensive inspection history.
- No business-directory, tenant, legal-entity, ownership, or automated municipal condition-history connector was added. NJ permit/BHI and Yonkers source boundaries remain explicit.

## Prepared release — 0.15.1 address-area reset and NJ manual condition-record access
- Extends the existing shared search form behavior; it does not change address suggestion providers, region inference, search routes, query parameters, or data-source calls.
- Clearing the address resets the selector to `all` / automatic mode immediately. Subsequent typing retains automatic mode so the new address is independently inferred.
- Partial edits to a non-empty address preserve a visitor's explicit manual area selection. Edits after an autocomplete selection continue to revert to automatic mode as before.
- Adds a small pure state-transition helper and regression tests for clearing, replacement typing, partial editing, and autocomplete-selected text.
- The package added manual DCA Housing/Fire/Elevator access and the editable municipal OPRA request draft. These did not create automated inspection/complaint/violation connectors.
- Full repository typecheck, complete test suite, production build, importer result, and deployed behavior remain pending after upload.

## Prepared release — 0.15.2 Jersey City municipal source-registry pilot
- Adds a machine-readable New Jersey municipal source registry, initially verified for Jersey City only; it is explicitly marked pilot/non-statewide.
- Shows municipality-specific local source access only when the municipality reported by a returned NJGIN parcel exactly matches a registry name or alias. No municipality is inferred from a fuzzy street/address string.
- Provides manual access to the Jersey City Office of Code Compliance, SeeClickFix public request map, and historical/active public permits and licensing search. These sources are not queried by Ownr and do not contribute to source status/counts.
- SeeClickFix API access remains disabled pending licence/terms review and provider confirmation for Ownr's intended reuse. The public issue map is described as resident reports/service requests, not verified violations or inspection findings.
- Adds focused municipality resolver tests; full app tests/typecheck/build, importer result, live Vercel behavior, and visual QA remain pending.

## Decisions
- Keep core search and results free and usable without an account.
- Do not require visitor login to view public building history.
- Prioritize complaints, violations, enforcement, and building-condition history; defer ownership networks, LLC research, deeds, and portfolio tools.
- Keep source-catalog status separate from actual connector/ingestion health.
- Never infer safety from missing or incomplete public records.
- Never merge record types from different jurisdictions merely to simplify rendering; use explicit type guards and jurisdiction-specific components.
