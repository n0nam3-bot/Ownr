import { boroughFromZip, normalizeBorough, parseNycAddress } from "./address-normalize.mjs";

export const HPD_DATASETS = {
  buildings: { id: "kj4p-ruqc", title: "Buildings Subject to HPD Jurisdiction" },
  registrations: { id: "tesw-yqqr", title: "Multiple Dwelling Registrations" },
  contacts: { id: "feu5-w2e2", title: "Registration Contacts" },
  violations: { id: "wvxf-dwi5", title: "Housing Maintenance Code Violations" },
  complaints: { id: "ygpa-z7cr", title: "Housing Maintenance Code Complaints and Problems" },
};

const SOCRATA_BASE = "https://data.cityofnewyork.us/resource";
const SOURCE_LINKS = {
  buildings: "https://data.cityofnewyork.us/d/kj4p-ruqc",
  violations: "https://data.cityofnewyork.us/d/wvxf-dwi5",
  complaints: "https://data.cityofnewyork.us/d/ygpa-z7cr",
  hpdOnline: "https://hpdonline.nyc.gov/hpdonline/",
};
const MAX_BUILDINGS = 8;
// Keep enough of the building history to be useful while bounding a single search.
// Socrata supports larger page sizes; the UI marks a source capped at this limit.
const MAX_CONDITION_RECORDS = 5_000;
const REQUEST_TIMEOUT_MS = 15_000;
const SOURCE_CACHE_SECONDS = 600;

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

function buildAddressWhere(parsed, fields = {}) {
  const houseFields = fields.houseFields ?? ["housenumber", "lowhousenumber", "highhousenumber"];
  const streetField = fields.streetField ?? "streetname";
  const boroughField = fields.boroughField ?? "borough";
  const boroughIdField = Object.hasOwn(fields, "boroughIdField") ? fields.boroughIdField : "boroid";
  const zipField = fields.zipField ?? "zip";
  const streetCondition = parsed.streetVariants
    .map((street) => `upper(${streetField}) = ${soqlQuote(street)}`)
    .join(" OR ");
  const houseNumberCondition = houseFields
    .map((field) => `upper(${field}) = ${soqlQuote(parsed.houseNumber)}`)
    .join(" OR ");
  const parts = [`(${houseNumberCondition})`, `(${streetCondition})`];
  if (parsed.borough) {
    const boroughId = boroughIdFor(parsed.borough);
    if (boroughIdField && boroughId) parts.push(`${boroughIdField} = ${boroughId}`);
    else parts.push(`upper(${boroughField}) = ${soqlQuote(parsed.borough)}`);
  }
  if (parsed.zip) parts.push(`${zipField} = ${soqlQuote(parsed.zip)}`);
  return parts.join(" AND ");
}

function boroughIdFor(value) {
  const borough = normalizeBorough(value);
  return ({ MANHATTAN: "1", BRONX: "2", BROOKLYN: "3", QUEENS: "4", "STATEN ISLAND": "5" })[borough] ?? null;
}

function boroughIdForAddress(boroughId, borough, zip) {
  const suppliedId = asText(boroughId);
  if (suppliedId && ["1", "2", "3", "4", "5"].includes(suppliedId)) return suppliedId;
  const zipBorough = boroughFromZip(zip);
  const rawBorough = asText(borough)?.trim().toUpperCase();
  if (rawBorough === "NEW YORK") return zipBorough ? boroughIdFor(zipBorough) : null;
  return boroughIdFor(borough) ?? boroughIdFor(zipBorough);
}

function conditionAddressRow(row, type) {
  if (type === "violation") {
    return {
      buildingid: asText(row.buildingid),
      boroid: boroughIdForAddress(row.boroid, row.boro, row.zip),
      boro: asText(row.boro),
      housenumber: asText(row.housenumber),
      lowhousenumber: asText(row.lowhousenumber),
      highhousenumber: asText(row.highhousenumber),
      streetname: asText(row.streetname),
      zip: asText(row.zip),
      block: asText(row.block),
      lot: asText(row.lot),
      bin: null,
      communityboard: null,
    };
  }
  return {
    buildingid: asText(row.building_id),
    boroid: boroughIdForAddress(row.boroid, row.borough, row.post_code),
    boro: asText(row.borough),
    housenumber: asText(row.house_number),
    lowhousenumber: asText(row.house_number),
    highhousenumber: asText(row.house_number),
    streetname: asText(row.street_name),
    zip: asText(row.post_code),
    block: asText(row.block),
    lot: asText(row.lot),
    bin: null,
    communityboard: null,
  };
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
      cache: "force-cache",
      next: { revalidate: SOURCE_CACHE_SECONDS },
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

function buildBbl(building) {
  const borough = asNumberText(building.boroid);
  const block = asNumberText(building.block);
  const lot = asNumberText(building.lot);
  if (!borough || !block || !lot || !["1", "2", "3", "4", "5"].includes(borough)) return null;
  return `${borough}${block.padStart(5, "0")}${lot.padStart(4, "0")}`;
}

function buildingAddress(row) {
  const low = asText(row.lowhousenumber);
  const high = asText(row.highhousenumber);
  const house = asText(row.housenumber) ?? (low && high && low !== high ? `${low}-${high}` : low ?? high ?? "");
  const street = asText(row.streetname) ?? "";
  return [house, street].filter(Boolean).join(" ");
}

function mapViolation(row) {
  const status = asText(row.violationstatus);
  const classCode = asText(row.class)?.toUpperCase() ?? null;
  const classLabels = {
    A: "Class A · Non-hazardous",
    B: "Class B · Hazardous",
    C: "Class C · Immediately hazardous",
    I: "Class I · Order / information notice",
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
    rentImpairing: asText(row.rentimpairing)?.toUpperCase() === "Y" ? true : asText(row.rentimpairing)?.toUpperCase() === "N" ? false : null,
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
  // This wider HPD building file includes buildings HPD has registered, received
  // complaints about, litigated, or worked on; it is a better search root than
  // the registrations file alone.
  const buildingResult = await settledRows("buildings", HPD_DATASETS.buildings.id, {
    $select: "buildingid,boroid,boro,housenumber,lowhousenumber,highhousenumber,streetname,zip,block,lot,bin,communityboard,managementprogram,dobbuildingclass,legalclassa,legalclassb,legalstories,lifecycle,recordstatus",
    $where: buildAddressWhere(parsed),
    $limit: "25",
  }, fetchImpl);
  const buildingRows = buildingResult.rows;
  const buildingsById = groupBy(
    buildingRows.filter((row) => asText(row.buildingid) !== null),
    (row) => String(row.buildingid),
  );
  let selectedBuildings = [...buildingsById.entries()].slice(0, MAX_BUILDINGS);
  let directAddressFallback = !selectedBuildings.length;
  let directFallbackBuildingCount = 0;
  let directViolationsResult = null;
  let directComplaintsResult = null;

  // The monthly building index can lag newer daily complaint/violation records.
  // If it has no address match, try the daily condition datasets by address so a
  // recently reported building is not silently presented as having no history.
  if (!selectedBuildings.length) {
    const [directViolations, directComplaints] = await Promise.all([
      settledRows("violations", HPD_DATASETS.violations.id, {
        $select: "violationid,buildingid,boroid,boro,housenumber,lowhousenumber,highhousenumber,streetname,zip,block,lot,apartment,class,inspectiondate,approveddate,novdescription,currentstatus,currentstatusdate,violationstatus,rentimpairing",
        $where: buildAddressWhere(parsed),
        $order: "inspectiondate DESC",
        $limit: String(MAX_CONDITION_RECORDS),
      }, fetchImpl),
      settledRows("complaints", HPD_DATASETS.complaints.id, {
        $select: "problem_id,complaint_id,building_id,borough,house_number,street_name,post_code,block,lot,apartment,received_date,major_category,minor_category,problem_status,problem_status_date,status_description",
        $where: buildAddressWhere(parsed, {
          houseFields: ["house_number"],
          streetField: "street_name",
          boroughField: "borough",
          boroughIdField: null,
          zipField: "post_code",
        }),
        $order: "received_date DESC",
        $limit: String(MAX_CONDITION_RECORDS),
      }, fetchImpl),
    ]);
    directViolationsResult = directViolations;
    directComplaintsResult = directComplaints;
    const fallbackRows = new Map();
    for (const [type, rows] of [["violation", directViolations.rows], ["complaint", directComplaints.rows]]) {
      for (const row of rows) {
        const id = type === "violation" ? asText(row.buildingid) : asText(row.building_id);
        if (!id) continue;
        const normalized = conditionAddressRow(row, type);
        const existing = fallbackRows.get(id);
        fallbackRows.set(id, existing ? Object.fromEntries(
          Object.entries(normalized).map(([key, value]) => [key, value ?? existing[key] ?? null]),
        ) : normalized);
      }
    }
    directFallbackBuildingCount = fallbackRows.size;
    selectedBuildings = [...fallbackRows.entries()].slice(0, MAX_BUILDINGS).map(([id, row]) => [id, [row]]);
  }

  const buildingIds = selectedBuildings.map(([buildingId]) => buildingId);
  const sourceParams = (ids, field, limit) => {
    const safeIds = ids.map(asNumberText).filter(Boolean);
    if (!safeIds.length) return null;
    return {
      $where: `${field} in (${safeIds.join(",")})`,
      $limit: String(limit),
    };
  };

  let violationsResult = { rows: [], error: null, notQueried: true };
  let complaintsResult = { rows: [], error: null, notQueried: true };
  if (buildingIds.length) {
    const violationsParams = sourceParams(buildingIds, "buildingid", MAX_CONDITION_RECORDS);
    const complaintsParams = sourceParams(buildingIds, "building_id", MAX_CONDITION_RECORDS);
    const [violations, complaints] = await Promise.all([
      directViolationsResult ?? (violationsParams
        ? settledRows("violations", HPD_DATASETS.violations.id, {
            ...violationsParams,
            $select: "violationid,buildingid,class,inspectiondate,approveddate,novdescription,currentstatus,currentstatusdate,violationstatus,rentimpairing,apartment",
            $order: "inspectiondate DESC",
          }, fetchImpl)
        : Promise.resolve({ rows: [], error: null, notQueried: true })),
      directComplaintsResult ?? (complaintsParams
        ? settledRows("complaints", HPD_DATASETS.complaints.id, {
            ...complaintsParams,
            $select: "problem_id,complaint_id,building_id,received_date,major_category,minor_category,problem_status,problem_status_date,status_description,apartment",
            $order: "received_date DESC",
          }, fetchImpl)
        : Promise.resolve({ rows: [], error: null, notQueried: true })),
    ]);
    violationsResult = violations;
    complaintsResult = complaints;

    const violationsByBuilding = groupBy(violationsResult.rows, (row) => String(row.buildingid));
    const complaintsByBuilding = groupBy(complaintsResult.rows, (row) => String(row.building_id));

    const boroughLabels = {
      MANHATTAN: "Manhattan",
      BRONX: "Bronx",
      BROOKLYN: "Brooklyn",
      QUEENS: "Queens",
      "STATEN ISLAND": "Staten Island",
    };

    const results = selectedBuildings.map(([buildingId, buildingList]) => {
      const building = buildingList[0];
      const violations = (violationsByBuilding.get(String(buildingId)) ?? []).map(mapViolation);
      const complaints = (complaintsByBuilding.get(String(buildingId)) ?? []).map(mapComplaint);
      const rawBoro = asText(building.boro)?.trim().toUpperCase();
      const zipBorough = boroughFromZip(building.zip);
      const boro = normalizeBorough(building.boroid)
        ?? (rawBoro === "NEW YORK" ? zipBorough : normalizeBorough(rawBoro))
        ?? zipBorough;
      return {
        id: `hpd-${buildingId}`,
        buildingId,
        address: buildingAddress(building),
        borough: boroughLabels[boro] ?? boro ?? "Borough not confirmed",
        zip: asText(building.zip),
        bbl: buildBbl(building),
        block: asText(building.block),
        lot: asText(building.lot),
        bin: asText(building.bin),
        communityBoard: asText(building.communityboard),
        buildingProfile: {
          sourceUrl: SOURCE_LINKS.buildings,
          managementProgram: asText(building.managementprogram),
          dobBuildingClass: asText(building.dobbuildingclass),
          legalClassAUnits: asText(building.legalclassa),
          legalClassBUnits: asText(building.legalclassb),
          legalStories: asText(building.legalstories),
          lifecycle: asText(building.lifecycle),
          recordStatus: asText(building.recordstatus),
        },
        violations,
        complaints,
        counts: {
          openViolations: violations.filter((item) => item.status === "Open").length,
          closedViolations: violations.filter((item) => item.status === "Closed").length,
          openClassBViolations: violations.filter((item) => item.status === "Open" && item.classCode === "B").length,
          openClassCViolations: violations.filter((item) => item.status === "Open" && item.classCode === "C").length,
          openRentImpairingViolations: violations.filter((item) => item.status === "Open" && item.rentImpairing === true).length,
          informationOrders: violations.filter((item) => item.classCode === "I").length,
          // The complaints dataset has one row per reported problem, not one row per complaint.
          complaints: new Set(complaints.map((item) => item.complaintId ?? `problem:${item.problemId ?? "unknown"}`)).size,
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
      truncated: buildingRows.length >= 25 || buildingsById.size > MAX_BUILDINGS || directFallbackBuildingCount > MAX_BUILDINGS || (directViolationsResult?.rows.length ?? 0) >= MAX_CONDITION_RECORDS || (directComplaintsResult?.rows.length ?? 0) >= MAX_CONDITION_RECORDS,
      sources: {
        buildings: { id: HPD_DATASETS.buildings.id, title: HPD_DATASETS.buildings.title, status: buildingResult.error ? "unavailable" : "retrieved", recordCount: buildingRows.length, truncated: buildingRows.length >= 25, error: buildingResult.error },
        violations: { id: HPD_DATASETS.violations.id, title: HPD_DATASETS.violations.title, status: violationsResult.error ? "unavailable" : violationsResult.notQueried ? "not_queried" : "retrieved", recordCount: violationsResult.rows.length, truncated: violationsResult.rows.length >= MAX_CONDITION_RECORDS, error: violationsResult.error },
        complaints: { id: HPD_DATASETS.complaints.id, title: HPD_DATASETS.complaints.title, status: complaintsResult.error ? "unavailable" : complaintsResult.notQueried ? "not_queried" : "retrieved", recordCount: complaintsResult.rows.length, truncated: complaintsResult.rows.length >= MAX_CONDITION_RECORDS, error: complaintsResult.error },
      },
      limitations: [
        "This lookup starts with HPD's Buildings Subject to HPD Jurisdiction dataset, which covers buildings HPD has registered, received a complaint about, litigated, worked on, or included in the Alternative Enforcement Program. It is broader than the registration file but is not a directory of every NYC building.",
        ...(directAddressFallback ? [buildingResult.error
          ? "The monthly HPD building index was unavailable, so Ownr searched the daily complaints and violations datasets directly by address. Results from that fallback may have fewer parcel or building-profile details."
          : "The monthly HPD building index did not match this address, so Ownr also searched the daily complaints and violations datasets directly by address. Results from that fallback may have fewer parcel or building-profile details."] : []),
        "The Buildings Subject to HPD Jurisdiction file is updated monthly; the complaints and violations datasets update daily. A newly added building may take time to appear in the building file.",
        "Ownership contacts, registrations, and title research are intentionally deferred from this renter-focused search and are not included in its current results.",
        "Complaints are public reports of housing problems and are not verified violations. HPD's complaints dataset contains one row per reported problem; a single complaint may therefore produce multiple problem rows. Ownr reports distinct complaint IDs separately from problem rows.",
        "An open HPD violation is active on HPD's records; this does not establish whether the physical condition has since been corrected.",
        "The Rent-Impairing flag is an HPD data field indicating a condition that constitutes, or if not promptly corrected will constitute, a fire hazard or serious threat to occupants; it is shown as HPD reports it and should be reviewed in the original record.",
        "Condition history is capped at 5,000 returned records per dataset for a single search. If the cap is reached, additional records may exist; use HPD Online and the linked source datasets for the complete official record.",
        "This is a live read-only source lookup. Records are not yet persisted into Ownr's database and are not a complete ownership portfolio search.",
      ],
      sourceLinks: SOURCE_LINKS,
    };
  }

  return {
    status: "success",
    jurisdiction: "nyc",
    parsedAddress: parsed,
    observedAt: new Date().toISOString(),
    results: [],
    matchedBuildings: 0,
    truncated: buildingRows.length >= 25 || (directViolationsResult?.rows.length ?? 0) >= MAX_CONDITION_RECORDS || (directComplaintsResult?.rows.length ?? 0) >= MAX_CONDITION_RECORDS,
    sources: {
      buildings: { id: HPD_DATASETS.buildings.id, title: HPD_DATASETS.buildings.title, status: buildingResult.error ? "unavailable" : "retrieved", recordCount: buildingRows.length, truncated: buildingRows.length >= 25, error: buildingResult.error },
      violations: { id: HPD_DATASETS.violations.id, title: HPD_DATASETS.violations.title, status: directViolationsResult?.error ? "unavailable" : directViolationsResult ? "retrieved" : "not_queried", recordCount: directViolationsResult?.rows.length ?? 0, truncated: (directViolationsResult?.rows.length ?? 0) >= MAX_CONDITION_RECORDS, error: directViolationsResult?.error ?? null },
      complaints: { id: HPD_DATASETS.complaints.id, title: HPD_DATASETS.complaints.title, status: directComplaintsResult?.error ? "unavailable" : directComplaintsResult ? "retrieved" : "not_queried", recordCount: directComplaintsResult?.rows.length ?? 0, truncated: (directComplaintsResult?.rows.length ?? 0) >= MAX_CONDITION_RECORDS, error: directComplaintsResult?.error ?? null },
    },
    limitations: [
      buildingResult.error
        ? "The HPD building index could not be retrieved. Ownr attempted direct address searches against the daily violation and complaint datasets but did not receive a building ID that could be used to construct a profile."
        : "No building ID linked to this address was returned by the HPD building index or the direct address searches of the HPD violations and complaints datasets. This does not establish that the property has no housing history in other agency records.",
      "HPD's building index is updated monthly; direct complaint and violation datasets update daily. Address variations or missing building identifiers can still prevent a match.",
    ],
    sourceLinks: SOURCE_LINKS,
  };
}
