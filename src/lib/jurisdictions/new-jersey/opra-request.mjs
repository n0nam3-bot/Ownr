function clean(value, fallback) {
  const normalized = String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return normalized || fallback;
}

/**
 * Build a property-specific draft OPRA request for the matched NJ municipality.
 * This only prepares text for the visitor; it does not submit a request.
 */
export function buildNjOpraRequestTemplate(result) {
  const address = clean(result?.query, "[property street address]");
  const parcels = Array.isArray(result?.properties) ? result.properties : [];
  const parcelLines = parcels.slice(0, 10).map((parcel, index) => {
    const municipality = clean(parcel?.municipality, "[municipality]");
    const county = clean(parcel?.county, "[county]");
    const block = clean(parcel?.block, "[block]");
    const lot = clean(parcel?.lot, "[lot]");
    const qualifier = clean(parcel?.qualifier, "none shown");
    const parcelId = clean(parcel?.parcelId, "not provided");
    return `${index + 1}. ${municipality}, ${county} County — Block ${block}, Lot ${lot}, Qualifier ${qualifier}, Parcel ID ${parcelId}`;
  });
  const parcelSection = parcelLines.length
    ? `Matched parcel identifiers (verify the correct parcel before sending):\n${parcelLines.join("\n")}${parcels.length > parcelLines.length ? `\nAdditional parcel matches not displayed: ${parcels.length - parcelLines.length}.` : ""}`
    : "Municipality / County / Block / Lot: [complete using the correct municipal parcel record; Ownr did not return a matched parcel]";
  const municipalities = [...new Set(parcels.map((parcel) => clean(parcel?.municipality, "")).filter(Boolean))];
  const recipient = municipalities.length === 1 ? municipalities[0] : "the municipality that maintains records for this property";

  return `Subject: OPRA request — property complaints, inspections, violations and enforcement — ${address}\n\nTo the ${recipient} Records Custodian:\n\nUnder the New Jersey Open Public Records Act (OPRA), please provide electronic copies of existing, disclosable records held by your municipality or office for the following property:\n\nProperty address: ${address}\n${parcelSection}\n\nPlease search records maintained by the municipal construction/code-enforcement office and, where applicable, housing/property-maintenance, zoning, fire-prevention, health, and other departments responsible for property-related enforcement. Please include the following categories to the extent such records are held by your office:\n\n1. Complaints and service requests concerning the property, including intake/received date, case or reference number, complaint category, assigned department, disposition, and closure date where recorded.\n2. Inspections and reinspections, including inspection date, inspection type, findings, results, inspector/department identification where disclosable, and existing reports, notices, photographs, or attachments.\n3. Notices of violation, citations, summonses, orders to correct, stop-work orders, unsafe-structure or vacate orders, penalties, and related enforcement actions, including current or final disposition where recorded.\n4. Construction and zoning permit applications, permits, amendments, certificates of occupancy, temporary certificates, final inspection approvals, and related property-specific records.\n5. Property-specific case correspondence and records showing the outcome or resolution of the matters above, to the extent disclosable.\n\nPlease search the full period for which responsive records are retained. If another municipal department or records custodian holds a category of responsive records, please identify that office or forward the request as permitted by your procedures. If no responsive records are located for a requested category, please state that no records were located for that category.\n\nFor any record withheld or redacted, please identify the legal basis and provide all reasonably segregable non-exempt portions. Please provide records electronically where available and advise me before incurring any unusual or substantial fees. This request seeks existing records and does not ask the municipality to create a new record.\n\nThank you.`;
}
