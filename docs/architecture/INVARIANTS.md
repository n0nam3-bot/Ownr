# Architecture Invariants

1. Every surfaced factual claim must be traceable to at least one source record.
2. Preserve the original source identifier, URL, observed timestamp, published/updated dates, and raw payload or immutable payload location.
3. A canonical property is scoped to a jurisdiction and a jurisdiction-specific stable key. Do not use address text alone as a parcel identity.
4. An entity name is not a unique identifier. Use official identifiers when available and retain aliases separately.
5. Property-to-entity links require a source record, role, evidence class, and explanation.
6. A recorded grantor/grantee relationship describes a transaction; it does not, by itself, establish present ownership.
7. Registration contacts, agents, service-of-process addresses, and managing agents are not necessarily beneficial owners.
8. Shared addresses and shared contacts are candidate-match features only.
9. Complaints, violations, inspections, permits, charges, and litigation are separate source concepts.
10. Source statuses are preserved verbatim; normalized status is an additional field, never a replacement.
11. Refresh cadence and stale-state must be visible at source and record level.
12. Respect source license, terms, rate limits, fees, redactions, and personal-data restrictions.
13. `catalogued` is not `connected`; `connected` requires a successful tested ingestion and freshness telemetry.
14. Empty search results are not proof that a property, owner, violation, or relationship does not exist.
15. A source outage or failed ingestion must never be masked by stale data presented as current.
16. Never use a DOB OATH/ECB respondent address as the subject property address. Associate ECB summonses to the searched property only through a verified building BIN.
17. Do not merge or sum DOB BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses as though they are one homogeneous violation type.
18. Every visitor-facing record summary must be plain language and traceable to its source fields. Show the original agency description and all returned record details inline; never require an expansion to understand what the source says. A translation must not change the source classification or status.
19. Unknown agency codes must remain unknown; never invent a meaning from an unverified code.
20. Complaints remain reports, not confirmed violations. Mixed statuses within one complaint must not be simplified to a single open/closed outcome.
21. Bronx addresses must not inherit “New York, NY” as the borough label from a generic postal locality. For HPD buildings, prefer numeric `boroid` (1 Manhattan, 2 Bronx, 3 Brooklyn, 4 Queens, 5 Staten Island); use explicit borough/county and ZIP fallback only where needed. A generic text value `NEW YORK` does not override a Bronx ID or ZIP.
22. Display every visitor-facing date as MM/DD/YYYY. Parse source date formats explicitly and use the same calendar date for display and newest-first sorting; invalid or missing dates must be labeled rather than guessed.
23. Display DOB complaints in one dedicated card and DOB civil penalties, DOB NOW safety violations, and OATH/ECB summonses in one enforcement card. Each card is sorted newest to oldest; do not merge distinct source events or hide descriptions behind a record-details click.
24. A Yonkers parcel match verifies only the parcel/address association. It is not a housing complaint, violation, inspection, occupancy count, deed/title determination, or safety assessment.
25. Do not request or display Westchester GIS `OWNERNAME` or `OWNERADDRESS` in the renter-first Yonkers lookup; ownership research is deferred.
26. Translate only verified NYS property class codes from the published assessment reference. Common house, residential, apartment, lodging, restaurant, office, retail, and other commercial classes may be described where mapped; unknown or municipality-specific codes must not be guessed. A property class is not a unit count, occupant identity, or safety finding.
27. Yonkers CitySquared records remain external until a documented public address-query API or complete supported export is verified. The complaint intake form is not a historical complaint dataset.
28. NJGIN parcel searches must match against the property situs field `PROP_LOC` and municipality `MUN_NAME`. Never query or display owner mailing-address fields (`ST_ADDRESS`, `CITY_STATE`, `ZIP5`) or owner names.
29. NJ parcel identity must use a jurisdiction-specific parcel identifier. Prefer `GIS_PIN`; do not treat `PIN_NODUP = XXXNLL` as a unique parcel ID. Preserve block, lot, qualifier, and MOD-IV code as strings.
30. NJ DCA construction permits may be joined to NJGIN only by exact Treasury/MOD-IV municipality code (`treasurycode` / `CD_CODE`), block, and lot. DCA `comu` is not the MOD-IV join key. Preserve leading zeros and do not coerce tax identifiers to numbers.
31. NJ DCA construction permits/certificates are not complaints, confirmed code violations, or inspection records. Tax-lot-level permit matching without a qualifier must not be attributed to a particular apartment or condo unit.
32. NJ DCA dataset incompleteness, monthly update cadence, two-month review lag, and 60-month retention must be disclosed. Empty, capped, or unavailable results are not proof of a clean property history.
33. Do not scrape or reverse-engineer NJ DCA BHI or municipal portals. Link to official manual access paths until a documented supported feed or authorized data export is verified.
34. Keep NJGIN, NJ DCA, NYC, and Yonkers source status `in_progress` until representative production verification establishes live retrieval, correct field semantics, freshness, and failure handling.

35. Public history periods are a presentation filter, not a deletion or retention policy. Default to the most recent five years, offer 12 months, 3 years, 5 years, 7 years, and all returned history, and preserve every older record that is open, unresolved, has unknown status, or has no parseable date. Only an explicitly resolved/closed older record may be excluded from a recent view.
36. NYC HPD and DOB history must fetch only the first 25 newest source rows initially. Later pages are requested from NYC Open Data only after user action through the server history-page endpoint. Apply stable date-descending and identifier tie-break ordering before `$limit`/`$offset`; never download thousands of hidden rows into the browser. HPD pages must be scoped to the exact verified Building ID.
37. Source-side pagination is capped at offset 49,975 (up to 50,000 rows per source/building including the first page). This is a request-safety ceiling, not proof that older agency records do not exist. Disclose the cap and link the original agency dataset.
38. All-time agency counts are separate aggregate queries, not counts inferred from the first page or a date-filtered view. If an aggregate fails or reaches its safety limit, show the total as unknown. Never imply that an unavailable/capped source has zero records.
39. DOB complaints, legacy civil penalties, DOB NOW safety violations, and OATH/ECB summonses keep separate source IDs, query semantics, status fields, and tie-breakers. Similar rows across DOB enforcement datasets may overlap and must not be described as unique violations.
40. When a source query uses a municipality predicate that may be affected by official municipality suffixes/prefixes, normalize and verify the returned municipality exactly before displaying a parcel. A street-only fallback must still exact-match the requested municipality; never substitute a nearby municipality's same-numbered address.
41. Retry only bounded transient HTTP responses (429, 502, 503, 504) once. Do not blindly repeat timed-out requests; expose independent source failures and preserve any other source's successful partial result.

42. Property-use classes from PLUTO, MOD-IV, or NYS assessment rolls are parcel/tax-lot assessment context only. Do not infer current occupancy, a specific business/tenant, a unit's use, rental status, complaints, violations, inspection results, or safety from a class code.
43. NYC PLUTO matching must be constrained by a resolved borough or five-digit ZIP. If locality is missing, return `locality_required`; never return cross-borough same-address candidates as one property's matches.
44. NYC PLUTO is one row per tax lot in the general case; some condominium datasets have separate lot behavior. Tax-lot totals may aggregate multiple structures and uses. Do not attribute units, floors, building count, or use to a specific dwelling or storefront.
45. NYC PLUTO queries must select only needed property-context fields and must not request owner-name or owner-address columns.
46. Business-property coverage in this release means property-use classification of premises such as retail, restaurant, office, hotel, or industrial parcels where published. It does not mean business directory lookup, company-tenant matching, legal-entity research, or ownership attribution.
47. HPD coverage remains bounded by HPD's housing jurisdiction. DOB address-based complaints/enforcement and PLUTO property context supplement it; a property class or a no-HPD-match state is not proof of no condition history.

48. NYC DOB permits, Certificates of Occupancy, complaints, violations, and inspections are separate record families. Never merge them into one condition count or present a permit/C/O as an inspection or violation.
49. DOB NOW/BIS permit and C/O source counts remain separate. Do not sum them as a unique event count; related applications or work can appear in more than one dataset.
50. Match DOB NOW approved permits, BIS permits, and legacy BIS C/Os by exact subject borough + house number + street (with normalized street suffix variants), or a verified seven-digit subject BIN. Keep exact borough matching; never use a same-number/same-street record from another borough.
51. Query current DOB NOW Certificates of Occupancy (`pkdm-hqz6`) by verified seven-digit BIN only. Its `house_no`, `street_name`, and `zip_code` describe the owner/filing representative address, not the subject building; do not select or filter these fields.
52. DOB NOW: Build Approved Permits (`rbx6-tga4`) excludes Electrical, Elevator, and Limited Alteration Application permit datasets. Disclose these coverage exclusions; do not label the result as a complete permit inventory.
53. A permit record does not prove work was completed, passed inspection, or is defect-free. A Certificate of Occupancy is an agency occupancy document, not a current safety certification or a standalone inspection record.
54. Each new DOB property-record feed initially returns at most 25 rows and its own count. If the count query fails, count is unknown; if row retrieval fails, keep the source unavailable even if its count succeeds. Preserve successful partial records from other feeds.

55. Current DOB NOW Certificate of Occupancy subject-building BINs may be seeded only by the HPD matched-building index or the NYC DOB property-record connector's own exact borough + house number + street match from DOB NOW permits, BIS permits, or legacy BIS C/Os. Never seed from DOB complaint, violation, civil-penalty, or OATH/ECB respondent records.
56. NYC DOB permits and Certificates of Occupancy may be searched when a borough-qualified address is valid even if HPD returns no building profile. These records remain separate supporting property history and do not imply a complaint, violation, inspection, current occupancy, or safety result.
