import { parseNycAddress } from "./address-normalize.mjs";

export const DOB_DATASETS = {
  complaints: { id: "eabe-havv", title: "DOB Complaints Received", source: "complaints" },
  legacyViolations: { id: "3h2n-5cm9", title: "DOB Violations (BIS civil penalties)", source: "violations" },
  safetyViolations: { id: "855j-jady", title: "DOB Safety Violations (DOB NOW)", source: "violations" },
  ecbViolations: { id: "6bgk-3dad", title: "DOB ECB Violations (OATH/ECB summonses)", source: "violations" },
};

const SOCRATA_BASE = "https://data.cityofnewyork.us/resource";
const REQUEST_TIMEOUT_MS = 12_000;
const SOURCE_CACHE_SECONDS = 600;
const MAX_ROWS_PER_SOURCE = 750;

export const DOB_SOURCE_LINKS = {
  complaints: "https://data.cityofnewyork.us/d/eabe-havv",
  legacyViolations: "https://data.cityofnewyork.us/d/3h2n-5cm9",
  safetyViolations: "https://data.cityofnewyork.us/d/855j-jady",
  ecbViolations: "https://data.cityofnewyork.us/d/6bgk-3dad",
};

function text(value) {
  if (value === null || value === undefined) return null;
  const result = String(value).trim();
  return result ? result : null;
}

function quote(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function buildWhere(parsed, fields, buildingBins = []) {
  const terms = [];
  const safeBins = [...new Set(buildingBins.map(text).filter((value) => value && /^\d{7}$/.test(value)))];
  if (safeBins.length) {
    terms.push(`${fields.bin ?? "bin"} in (${safeBins.map(quote).join(",")})`);
  }
  if (parsed) {
    const street = parsed.streetVariants
      .map((value) => `upper(${fields.street}) = ${quote(value)}`)
      .join(" OR ");
    const addressParts = [`upper(${fields.house}) = ${quote(parsed.houseNumber)}`, `(${street})`];
    if (parsed.zip && fields.zip) addressParts.push(`${fields.zip} = ${quote(parsed.zip)}`);
    terms.push(`(${addressParts.join(" AND ")})`);
  }
  return terms.length > 1 ? `(${terms.join(" OR ")})` : terms[0] ?? "";
}

async function fetchRows(datasetId, params, fetchImpl = fetch) {
  const url = new URL(`${SOCRATA_BASE}/${datasetId}.json`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const headers = { Accept: "application/json" };
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) headers["X-App-Token"] = process.env.NYC_OPEN_DATA_APP_TOKEN;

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
    const isTimeout = error?.name === "TimeoutError" || error?.name === "AbortError";
    throw new Error(isTimeout ? "NYC DOB data request timed out." : "Could not reach NYC DOB public data.");
  }
  if (!response.ok) {
    if (response.status === 429) throw new Error("NYC Open Data rate-limited the DOB request.");
    throw new Error(`NYC DOB data returned HTTP ${response.status}.`);
  }
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("NYC DOB data returned an unexpected format.");
  return rows;
}

function parseDate(value) {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function orderRecent(rows, field) {
  return [...rows].sort((a, b) => parseDate(b[field]) - parseDate(a[field]));
}

async function readSource(key, params, fetchImpl) {
  const source = DOB_DATASETS[key];
  try {
    const rows = await fetchRows(source.id, params, fetchImpl);
    return {
      rows,
      status: {
        id: source.id,
        title: source.title,
        status: "retrieved",
        recordCount: rows.length,
        truncated: rows.length >= MAX_ROWS_PER_SOURCE,
        error: null,
      },
    };
  } catch (error) {
    return {
      rows: [],
      status: {
        id: source.id,
        title: source.title,
        status: "unavailable",
        recordCount: 0,
        truncated: false,
        error: error instanceof Error ? error.message : "Source request failed.",
      },
    };
  }
}

function mapComplaint(row) {
  return {
    id: text(row.complaint_number),
    status: text(row.status),
    dateEntered: text(row.date_entered),
    category: text(row.complaint_category),
    dispositionDate: text(row.disposition_date),
    dispositionCode: text(row.disposition_code),
    inspectionDate: text(row.inspection_date),
    unit: text(row.unit),
    bin: text(row.bin),
    zip: text(row.zip_code),
    sourceUrl: DOB_SOURCE_LINKS.complaints,
  };
}

function mapLegacyViolation(row) {
  return {
    id: text(row.isn_dob_bis_viol) ?? text(row.violation_number),
    bin: text(row.bin),
    violationNumber: text(row.violation_number),
    ecbNumber: text(row.ecb_number),
    violationType: text(row.violation_type_code),
    issueDate: text(row.issue_date),
    description: text(row.description),
    dispositionDate: text(row.disposition_date),
    dispositionComments: text(row.disposition_comments),
    sourceUrl: DOB_SOURCE_LINKS.legacyViolations,
  };
}

function mapSafetyViolation(row) {
  return {
    id: text(row.violation_number),
    bin: text(row.bin),
    violationNumber: text(row.violation_number),
    violationType: text(row.violation_type),
    status: text(row.violation_status),
    issueDate: text(row.violation_issue_date),
    remarks: text(row.violation_remarks),
    cycleEndDate: text(row.cycle_end_date),
    deviceType: text(row.device_type),
    sourceUrl: DOB_SOURCE_LINKS.safetyViolations,
  };
}

function mapEcbViolation(row) {
  return {
    id: text(row.ecb_violation_number) ?? text(row.dob_violation_number),
    bin: text(row.bin),
    violationNumber: text(row.ecb_violation_number),
    dobViolationNumber: text(row.dob_violation_number),
    status: text(row.ecb_violation_status),
    severity: text(row.severity),
    violationType: text(row.violation_type),
    issueDate: text(row.issue_date),
    hearingDate: text(row.hearing_date),
    servedDate: text(row.served_date),
    sourceUrl: DOB_SOURCE_LINKS.ecbViolations,
  };
}

function notSearchedSource(key, reason) {
  const source = DOB_DATASETS[key];
  return {
    rows: [],
    status: {
      id: source.id,
      title: source.title,
      status: "not_searched",
      recordCount: 0,
      truncated: false,
      error: reason,
    },
  };
}

export async function searchNycDobAddress(query, options = {}) {
  const parsed = parseNycAddress(query);
  if (!parsed) {
    return {
      status: "invalid_query",
      observedAt: new Date().toISOString(),
      complaints: [],
      legacyViolations: [],
      safetyViolations: [],
      ecbViolations: [],
      sources: {},
      truncated: false,
      sourceLinks: DOB_SOURCE_LINKS,
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const buildingBins = options.buildingBins ?? [];
  const sharedLimit = String(MAX_ROWS_PER_SOURCE);
  const complaintWhere = buildWhere(parsed, { bin: "bin", house: "house_number", street: "house_street", zip: "zip_code" }, buildingBins);
  const legacyWhere = buildWhere(parsed, { bin: "bin", house: "house_number", street: "street" }, buildingBins);
  const safetyWhere = buildWhere(parsed, { bin: "bin", house: "house_number", street: "street" }, buildingBins);
  // ECB respondent addresses identify the cited party, not necessarily the
  // subject building. Only use the building BIN supplied by HPD for this join.
  const safeBuildingBins = [...new Set(buildingBins.map(text).filter((value) => value && /^\d{7}$/.test(value)))];
  const ecbWhere = safeBuildingBins.length
    ? `bin in (${safeBuildingBins.map(quote).join(",")})`
    : null;

  const [complaints, legacy, safety, ecb] = await Promise.all([
    readSource("complaints", {
      $select: "complaint_number,status,date_entered,house_number,house_street,zip_code,bin,complaint_category,disposition_date,disposition_code,inspection_date,unit",
      $where: complaintWhere,
      $limit: sharedLimit,
    }, fetchImpl),
    readSource("legacyViolations", {
      $select: "isn_dob_bis_viol,boro,bin,issue_date,violation_type_code,violation_number,house_number,street,disposition_date,disposition_comments,description,ecb_number",
      $where: legacyWhere,
      $limit: sharedLimit,
    }, fetchImpl),
    readSource("safetyViolations", {
      $select: "bin,violation_issue_date,violation_number,violation_type,violation_remarks,violation_status,device_number,device_type,cycle_end_date,borough,block,lot,house_number,street,city",
      $where: safetyWhere,
      $limit: sharedLimit,
    }, fetchImpl),
    ecbWhere
      ? readSource("ecbViolations", {
          $select: "ecb_violation_number,ecb_violation_status,dob_violation_number,bin,boro,block,lot,hearing_date,served_date,issue_date,severity,violation_type",
          $where: ecbWhere,
          $limit: sharedLimit,
        }, fetchImpl)
      : Promise.resolve(notSearchedSource("ecbViolations", "A verified building BIN from HPD is required to associate ECB summonses with the searched property. Respondent addresses are not used as building addresses.")),
  ]);

  const sources = {
    dobComplaints: complaints.status,
    dobLegacyViolations: legacy.status,
    dobSafetyViolations: safety.status,
    dobEcbViolations: ecb.status,
  };
  return {
    status: "success",
    observedAt: new Date().toISOString(),
    complaints: orderRecent(complaints.rows, "date_entered").map(mapComplaint),
    legacyViolations: orderRecent(legacy.rows, "issue_date").map(mapLegacyViolation),
    safetyViolations: orderRecent(safety.rows, "violation_issue_date").map(mapSafetyViolation),
    ecbViolations: orderRecent(ecb.rows, "issue_date").map(mapEcbViolation),
    sources,
    truncated: Object.values(sources).some((item) => item.truncated),
    sourceLinks: DOB_SOURCE_LINKS,
    limitations: [
      "DOB complaints include reports received by the Department of Buildings, including reports originating from 311 or entered by DOB staff. A complaint is not proof that a violation was found or that a condition exists today.",
      "DOB civil penalties, DOB NOW safety violations, and OATH/ECB summonses are separate record types with different statuses and procedures. Their source status is preserved rather than translated into a single building condition score.",
      "NYC Open Data notes that some civil penalties may appear in both the older DOB Violations and newer DOB Safety Violations datasets. Do not add their raw counts together as unique violations without deduplication against the official identifiers.",
      "Each DOB dataset query is capped at 750 rows for this address search. A reached cap means additional records may exist in the official source.",
      "DOB complaint categories and disposition codes are agency codes. Ownr displays the published codes and dates without claiming that a complaint was substantiated unless the record explicitly says so.",
      ...(safeBuildingBins.length ? [] : ["OATH/ECB summonses were not queried because HPD did not provide a building BIN for this address. ECB respondent addresses are not treated as the subject building address."]),
    ],
    sourceLinks: DOB_SOURCE_LINKS,
  };
}
