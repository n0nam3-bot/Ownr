# New Jersey condition-record access

## Purpose and current capability

Ownr's automated New Jersey lookup currently retrieves NJGIN situs-parcel context and joins the published NJ DCA construction-permit/certificate dataset by exact MOD-IV/Treasury municipality code, block, and lot. That permit feed remains partial statewide context: it is not an address-indexed complaints, violations, inspection, or enforcement database.

The NJ results page now provides verified official manual lookup routes for DCA Housing Inspection, DCA Fire Safety, DCA Elevator Safety, and municipal public records. It also builds an editable OPRA request draft from the searched address and any NJGIN parcel matches. These features improve source discovery; they do **not** turn those sources into automated Ownr connectors.

## Official State inspection portals

### DCA Bureau of Housing Inspection

- Program information: <https://www.nj.gov/dca/codes/offices/housinginspection.shtml>
- Property search: <https://serviceportal.dca.nj.gov/ultra-bhi-home/ultra-bhi-propertysearch/>
- Scope: hotels and multiple dwellings generally containing three or more dwelling units, subject to statutory exclusions and local cooperative arrangements.
- The service may expose inspection reports, certificates, and judgments for properties on file. Some actions may require registration or authorization.
- It is not a universal housing-condition source for one- or two-family houses, every apartment property, or all municipal code enforcement.
- No documented public address-query API or authorized bulk export has been verified for Ownr.

### DCA Bureau of Fire Code Enforcement

- Official portal: <https://firesolutions.dca.nj.gov/ultra-fire-home/>
- The portal presents a property-search and registration workflow. DCA's portal help identifies Bureau of Fire Code Enforcement support for registrations, inspections, invoices, certificates, and residential smoke-certificate inspection matters for properties handled by the State program.
- The portal's public pages do not establish that every inspection report, complaint, or enforcement record can be publicly retrieved without an account or authorization.
- It is not a statewide history of every local fire official's inspections or municipal fire-prevention activity.
- No documented public address-query API or authorized bulk export has been verified for Ownr.

### DCA Elevator Safety

- Program and jurisdiction information: <https://www.nj.gov/dca/codes/offices/elevatorsafety.shtml>
- Service portal: <https://serviceportal.dca.nj.gov/ultra-home/>
- DCA states that the Elevator Safety unit registers elevator devices statewide and that the portal supports searches of registered devices by county and municipality.
- Elevator-subcode jurisdiction varies by municipality: the State, a local subcode official, or a third-party agency may be responsible. DCA conducts cyclical and acceptance inspections where the State has jurisdiction.
- A registered device or portal search is not a complete inspection/violation history for a building. Verify the responsible jurisdiction for the municipality and device.
- No documented public address-query API or authorized bulk export has been verified for Ownr.

## Municipal property-condition records and OPRA

New Jersey's Uniform Construction Code regulation, N.J.A.C. 5:23-4.5(a), requires a municipality to ensure that its construction official maintains a central file system by block and lot for each property for which a construction permit has been issued or requested or for which an action has been taken by the municipal enforcing agency. The rule says these files include relevant information, including inspection reports and correspondence, for construction-permit or certificate-of-occupancy applications.

Official regulation: <https://www.nj.gov/dca/codes/codreg/pdf_regs/njac_5_23_4.pdf#page=30>

This rule is an important route to construction-enforcement records, but it must not be overstated. It does not establish that every complaint, property-maintenance matter, zoning case, fire inspection, health matter, or other department's record is in the construction file. Those records may be maintained by different municipal offices and are subject to their own retention and disclosure rules.

Ownr's page creates an editable OPRA request draft with:

- the address submitted to Ownr;
- the matched NJGIN municipality and county;
- available block, lot, qualifier, and parcel identifier values;
- separate requests for complaints/service requests, inspections/reinspections, violation notices and orders, construction/zoning permits and certificates, and property-specific correspondence/outcomes;
- a request for electronic records and reasonably segregable non-exempt portions.

Visitors must verify the correct parcel before sending the request, particularly when NJGIN returns more than one candidate. If no parcel match is returned, the draft includes placeholders that must be completed by the visitor. The helper does not submit, email, file, or track the OPRA request, and it does not guarantee the municipality will hold or disclose the requested records.

New Jersey Government Records Council: <https://www.nj.gov/grc/>

Official adoptable OPRA request form: <https://www.nj.gov/grc/custodians/request/index.html>

## Source classification and presentation rules

- `integrationStatus: "catalogued"` means a documented source/link only. BHI, Fire Safety, Elevator Safety, and municipal OPRA records must not appear as rows in the automated source status or record count display.
- Only sources actually queried by a tested connector may be described as automatically searched.
- Preserve complaints/reports separately from confirmed agency-issued violations, inspection outcomes, orders, permits, certificates, and judgments.
- A municipal response of no records, no response, denied/redacted records, source not applicable, or a portal that requires authorization are different outcomes. Never collapse them into zero history.
- Keep the jurisdictional scope, responsible authority, query method, retrieval date, source link, and known limits with each future connector.
- Do not infer property condition, current compliance, occupancy, or safety from a parcel classification, permit, registration, portal result, or missing record.

## Automation gate for future work

Do not scrape, reverse-engineer, automate browser interactions against, or call undocumented endpoints behind the DCA or municipal portals. A State or municipal source can be promoted from `catalogued` to an automated connector only after Ownr verifies one of the following:

1. a documented public API or open dataset with terms and rate limits that permit the intended use; or
2. an agency-authorized data export or feed with an approved use and refresh arrangement.

Before implementation, document fields, identifier quality, subject-property matching logic, jurisdictional responsibility, retention/freshness, status semantics, duplicate behavior, error states, and privacy/redaction requirements. Prove the connector with fixtures and representative live records. Keep municipality-specific integrations separate where their systems and schemas differ.

## Next NJ engineering steps

1. Verify the new manual portal links and OPRA request draft on production after the ZIP is imported and deployed.
2. Build a municipality connector registry: municipality, record-system vendor, official portal/API, supported categories, responsible office, access method, matching keys, and verification status.
3. Identify municipalities with documented APIs or published datasets for complaints, code violations, inspections, and enforcement; implement only those connectors first.
4. Obtain documented/authorized access for DCA program data before attempting automation of BHI, Fire Safety, or Elevator Safety.
5. Add a coverage panel that distinguishes automated query success, manually linked sources, OPRA requested/pending/fulfilled/denied, unavailable sources, and categories not covered.
