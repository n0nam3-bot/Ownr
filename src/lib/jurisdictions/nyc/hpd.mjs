import { normalizeBorough, parseNycAddress } from "./address-normalize.mjs";

export const HPD_DATASETS = {
  registrations: { id: "tesw-yqqr", title: "Multiple Dwelling Registrations" },
  contacts: { id: "feu5-w2e2", title: "Registration Contacts" },
  violations: { id: "wvxf-dwi5", title: "Housing Maintenance Code Violations" },
  complaints: { id: "ygpa-z7cr", title: "Housing Maintenance Code Complaints and Problems" },
};

const SOCRATA_BASE = "https://data.cityofnewyork.us/resource";
const SOURCE_LINKS = {
  registrations: "https://data.cityofnewyork.us/d/tesw-yqqr",
  contacts: "https://data.cityofnewyork.us/d/feu5-w2e2",
  violations: "https://data.cityofnewyork.us/d/wvxf-dwi5",
  complaints: "https://data.cityofnewyork.us/d/ygpa-z7cr",
  hpdOnline: "https://hpdonline.nyc.gov/hpdonline/",
};
const MAX_BUILDINGS = 8;
const REQUEST_TIMEOUT_MS = 15_000;

export class HpdSourceError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = "HpdSourceError";
    this.status = status;
  }
}

function soqlQuote(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function buildAddressWhere(parsed) {
  const streetCondition = parsed.streetVariants
    .map((street) => `upper(streetname) = ${soqlQuote(street)}`)
    .join(" OR ");
  const houseNumberCondition = ["housenumber", "lowhousenumber", "highhousenumber"]
    .map((field) => `upper(${field}) = ${soqlQuote(parsed.houseNumber)}`)
    .join(" OR ");
  const parts = [
    `(${houseNumberCondition})`,
    `(${streetCondition})`,
  ];
  if (parsed.borough) parts.push(`upper(boro) = ${soqlQuote(parsed.borough)}`);
  if (parsed.zip) parts.push(`zip = ${soqlQuote(parsed.zip)}`);
  return parts.join(" AND ");
}

async function fetchSocrataRows(datasetId, params, fetchImpl = fetch) {
  const url = new URL(`${SOCRATA_BASE}/${datasetId}.json`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const headers = { Accept: "application/json" };
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) {
    headers["X-App-Token"] = process.env.NYC_OPEN_DATA_APP_TOKEN;
  }

  let response;
  try {
    response = await fetchImpl(url, {
      method: "GET",
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    throw new HpdSourceError(
      timedOut
        ? "NYC HPD data did not respond before the request timed out. Please try again."
        : "Ownr could not reach NYC Open Data. Please try again later.",
      503,
    );
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new HpdSourceError("NYC Open Data rate-limited this request. Please try again shortly.", 503);
    }
    throw new HpdSourceError(`NYC Open Data returned an unavailable response (${response.status}).`, 502);
  }

  let rows;
  try {
    rows = await response.json();
  } catch {
    throw new HpdSourceError("NYC Open Data returned a response Ownr could not read.", 502);
  }
  if (!Array.isArray(rows)) {
    throw new HpdSourceError("NYC Open Data returned an unexpected data format.", 502);
  }
  return rows;
}

function asText(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text.length ? text : null;
}

function asNumberText(value) {
  const text = asText(value);
  return text && /^\d+$/.test(text) ? text : null;
}

function buildBbl(registration) {
  const borough = asNumberText(registration.boroid);
  const block = asNumberText(registration.block);
  const lot = asNumberText(registration.lot);
  if (!borough || !block || !lot || !["1", "2", "3", "4", "5"].includes(borough)) return null;
  return `${borough}${block.padStart(5, "0")}${lot.padStart(4, "0")}`;
}

function registrationAddress(row) {
  const low = asText(row.lowhousenumber);
  const high = asText(row.highhousenumber);
  const house = asText(row.housenumber) ?? (low && high && low !== high ? `${low}-${high}` : low ?? high ?? "");
  const street = asText(row.streetname) ?? "";
  return [house, street].filter(Boolean).join(" ");
}

const CONTACT_ROLE_LABELS = {
  individualowner: "Individual Owner",
  corporateowner: "Corporate Owner",
  jointowner: "Joint Owner",
  agent: "Agent",
  managingagent: "Managing Agent",
  headofficer: "Head Officer",
  officer: "Officer",
  shareholder: "Shareholder",
  sitemanager: "Site Manager",
  lessee: "Lessee",
};

function contactRoleKey(value) {
  return String(value ?? "").replace(/[\s_-]/g, "").toLowerCase();
}

function mapContact(row) {
  const corporation = asText(row.corporationname);
  const person = [row.firstname, row.middleinitial, row.lastname]
    .map(asText)
    .filter(Boolean)
    .join(" ");
  const rawRole = asText(row.type);
  const role = CONTACT_ROLE_LABELS[contactRoleKey(rawRole)] ?? rawRole ?? "Unspecified registration contact";
  return {
    id: asText(row.registrationcontactid),
    registrationId: asText(row.registrationid),
    role,
    name: corporation ?? person ?? asText(row.contactdescription) ?? "Name not provided",
    contactDescription: asText(row.contactdescription),
    isOrganization: Boolean(corporation),
  };
}

function isRegisteredOwnerRole(role) {
  return ["individualowner", "corporateowner", "jointowner"].includes(contactRoleKey(role));
}

function mapViolation(row) {
  const status = asText(row.violationstatus);
  const classCode = asText(row.class)?.toUpperCase() ?? null;
  const classLabels = {
    A: "Class A · Non-hazardous",
    B: "Class B · Hazardous",
    C: "Class C · Immediately hazardous",
    I: "Class I · Information order",
  };
  return {
    id: asText(row.violationid),
    classCode,
    classLabel: classCode ? classLabels[classCode] ?? `Class ${classCode}` : "Class not provided",
    description: asText(row.novdescription) ?? "HPD violation record",
    status: status?.toLowerCase() === "open" ? "Open" : status?.toLowerCase() === "close" ? "Closed" : "Not stated",
    currentStatus: asText(row.currentstatus),
    inspectionDate: asText(row.inspectiondate),
    approvedDate: asText(row.approveddate),
    statusDate: asText(row.currentstatusdate),
    apartment: asText(row.apartment),
    sourceUrl: SOURCE_LINKS.violations,
  };
}

function mapComplaint(row) {
  return {
    problemId: asText(row.problem_id),
    complaintId: asText(row.complaint_id),
    receivedDate: asText(row.received_date),
    majorCategory: asText(row.major_category),
    minorCategory: asText(row.minor_category),
    problemStatus: asText(row.problem_status),
    statusDescription: asText(row.status_description),
    apartment: asText(row.apartment),
    sourceUrl: SOURCE_LINKS.complaints,
  };
}

function latestRegistration(rows) {
  return [...rows].sort((left, right) => {
    const leftDate = Date.parse(left.lastregistrationdate ?? "") || 0;
    const rightDate = Date.parse(right.lastregistrationdate ?? "") || 0;
    return rightDate - leftDate;
  })[0];
}

function groupBy(values, keyFn) {
  const grouped = new Map();
  for (const value of values) {
    const key = keyFn(value);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(value);
  }
  return grouped;
}

async function settledRows(label, datasetId, params, fetchImpl) {
  try {
    return { label, rows: await fetchSocrataRows(datasetId, params, fetchImpl), error: null };
  } catch (error) {
    return { label, rows: [], error: error instanceof Error ? error.message : "Source unavailable" };
  }
}

/** Live, read-only address search over NYC HPD's published Socrata datasets. */
export async function searchNycHpdAddress(query, options = {}) {
  const parsed = parseNycAddress(query);
  if (!parsed) {
    return {
      status: "invalid_query",
      message: "For the current NYC connector, enter a street address with a house number (for example, 123 Main Street, Brooklyn, NY 11201). Owner-name, LLC-name, and parcel-only search are not connected yet.",
      results: [],
      parsedAddress: null,
      observedAt: new Date().toISOString(),
      sourceLinks: SOURCE_LINKS,
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const registrationRows = await fetchSocrataRows(HPD_DATASETS.registrations.id, {
    $select: "registrationid,buildingid,boroid,boro,housenumber,lowhousenumber,highhousenumber,streetname,zip,block,lot,bin,communityboard,lastregistrationdate,registrationenddate",
    $where: buildAddressWhere(parsed),
    $order: "lastregistrationdate DESC",
    $limit: "25",
  }, fetchImpl);

  const registrationsByBuilding = groupBy(
    registrationRows.filter((row) => asText(row.buildingid) !== null),
    (row) => String(row.buildingid),
  );
  const selectedBuildings = [...registrationsByBuilding.entries()].slice(0, MAX_BUILDINGS);
  const buildingIds = selectedBuildings.map(([buildingId]) => buildingId);
  const latestRegistrationIds = selectedBuildings
    .map(([, rows]) => asText(latestRegistration(rows)?.registrationid))
    .filter(Boolean);

  const sourceParams = (ids, field, limit) => {
    const safeIds = ids.map(asNumberText).filter(Boolean);
    if (!safeIds.length) return null;
    return {
      $where: `${field} in (${safeIds.join(",")})`,
      $limit: String(limit),
    };
  };

  let contactsResult = { rows: [], error: null, notQueried: true };
  let violationsResult = { rows: [], error: null, notQueried: true };
  let complaintsResult = { rows: [], error: null, notQueried: true };
  if (buildingIds.length) {
    const contactsParams = sourceParams(latestRegistrationIds, "registrationid", 300);
    const violationsParams = sourceParams(buildingIds, "buildingid", 100);
    const complaintsParams = sourceParams(buildingIds, "building_id", 100);
    const [contacts, violations, complaints] = await Promise.all([
      contactsParams
        ? settledRows("contacts", HPD_DATASETS.contacts.id, {
            ...contactsParams,
            $select: "registrationcontactid,registrationid,type,contactdescription,corporationname,title,firstname,middleinitial,lastname",
          }, fetchImpl)
        : Promise.resolve({ rows: [], error: null, notQueried: true }),
      violationsParams
        ? settledRows("violations", HPD_DATASETS.violations.id, {
            ...violationsParams,
            $select: "violationid,buildingid,registrationid,class,inspectiondate,approveddate,novdescription,currentstatus,currentstatusdate,violationstatus,apartment",
            $order: "inspectiondate DESC",
          }, fetchImpl)
        : Promise.resolve({ rows: [], error: null, notQueried: true }),
      complaintsParams
        ? settledRows("complaints", HPD_DATASETS.complaints.id, {
            ...complaintsParams,
            $select: "problem_id,complaint_id,building_id,received_date,major_category,minor_category,problem_status,problem_status_date,status_description,apartment",
            $order: "received_date DESC",
          }, fetchImpl)
        : Promise.resolve({ rows: [], error: null, notQueried: true }),
    ]);
    contactsResult = contacts;
    violationsResult = violations;
    complaintsResult = complaints;
  }

  const contactsByRegistration = groupBy(contactsResult.rows, (row) => String(row.registrationid));
  const violationsByBuilding = groupBy(violationsResult.rows, (row) => String(row.buildingid));
  const complaintsByBuilding = groupBy(complaintsResult.rows, (row) => String(row.building_id));

  const results = selectedBuildings.map(([buildingId, registrationList]) => {
    const registration = latestRegistration(registrationList);
    const registrationId = asText(registration.registrationid);
    const contacts = (contactsByRegistration.get(String(registrationId)) ?? []).map(mapContact);
    const violations = (violationsByBuilding.get(String(buildingId)) ?? []).map(mapViolation);
    const complaints = (complaintsByBuilding.get(String(buildingId)) ?? []).map(mapComplaint);
    const boro = normalizeBorough(registration.boro);
    const boroughLabels = {
      MANHATTAN: "Manhattan",
      BRONX: "Bronx",
      BROOKLYN: "Brooklyn",
      QUEENS: "Queens",
      "STATEN ISLAND": "Staten Island",
    };
    const owners = contacts.filter((contact) => isRegisteredOwnerRole(contact.role));
    const otherContacts = contacts.filter((contact) => !isRegisteredOwnerRole(contact.role));
    return {
      id: `hpd-${buildingId}`,
      buildingId,
      address: registrationAddress(registration),
      borough: boroughLabels[boro] ?? boro ?? "NYC borough not stated",
      zip: asText(registration.zip),
      bbl: buildBbl(registration),
      block: asText(registration.block),
      lot: asText(registration.lot),
      bin: asText(registration.bin),
      communityBoard: asText(registration.communityboard),
      registration: {
        registrationId,
        lastProcessedDate: asText(registration.lastregistrationdate),
        expirationDate: asText(registration.registrationenddate),
        sourceUrl: SOURCE_LINKS.registrations,
        totalRecordsForBuilding: registrationList.length,
      },
      registeredOwnerContacts: owners,
      otherRegistrationContacts: otherContacts,
      violations,
      complaints,
      counts: {
        ownerContacts: owners.length,
        otherContacts: otherContacts.length,
        openViolations: violations.filter((item) => item.status === "Open").length,
        closedViolations: violations.filter((item) => item.status === "Closed").length,
        complaintProblems: complaints.length,
      },
      sourceLinks: SOURCE_LINKS,
    };
  });

  return {
    status: "success",
    jurisdiction: "nyc",
    parsedAddress: parsed,
    observedAt: new Date().toISOString(),
    results,
    matchedBuildings: results.length,
    truncated: registrationRows.length >= 25 || registrationsByBuilding.size > MAX_BUILDINGS,
    sources: {
      registrations: { id: HPD_DATASETS.registrations.id, title: HPD_DATASETS.registrations.title, status: "retrieved", recordCount: registrationRows.length, error: null },
      contacts: { id: HPD_DATASETS.contacts.id, title: HPD_DATASETS.contacts.title, status: contactsResult.error ? "unavailable" : contactsResult.notQueried ? "not_queried" : "retrieved", recordCount: contactsResult.rows.length, error: contactsResult.error },
      violations: { id: HPD_DATASETS.violations.id, title: HPD_DATASETS.violations.title, status: violationsResult.error ? "unavailable" : violationsResult.notQueried ? "not_queried" : "retrieved", recordCount: violationsResult.rows.length, error: violationsResult.error },
      complaints: { id: HPD_DATASETS.complaints.id, title: HPD_DATASETS.complaints.title, status: complaintsResult.error ? "unavailable" : complaintsResult.notQueried ? "not_queried" : "retrieved", recordCount: complaintsResult.rows.length, error: complaintsResult.error },
    },
    limitations: [
      "This lookup searches HPD Multiple Dwelling Registrations for residential buildings subject to HPD registration requirements. A missing match does not establish that a property does not exist or has no public records.",
      "The latest processed registration is not a title record. Its expiration date is shown when supplied; an expired registration is not current according to the HPD record.",
      "HPD registration contacts are shown with the role HPD lists; registration contacts are not independent proof of current deed ownership or beneficial ownership.",
      "Complaints are reports of housing problems and are not verified violations. HPD violation status and class are shown separately.",
      "An open HPD violation is active on HPD's records; this does not establish whether the physical condition has since been corrected.",
      "This is a live read-only source lookup. Records are not yet persisted into Ownr's database and are not a complete ownership portfolio search.",
    ],
    sourceLinks: SOURCE_LINKS,
  };
}
