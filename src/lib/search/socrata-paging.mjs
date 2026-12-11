const SOCRATA_HOST = "data.cityofnewyork.us";
export const RECORD_PAGE_SIZE = 25;
export const MAX_HISTORY_OFFSET = 49_975; // 25-row pages, including the first 25 rows, cap at 50,000 total records.
const MAX_MATCHED_BUILDINGS = 8;


export function getHpdPageSourceAvailability(sourceStatuses, source) {
  const key = source === "hpd_violations" ? "violations" : "complaints";
  const status = sourceStatuses?.[key]?.status ?? "unknown";
  return { available: status === "retrieved", status, key };
}

export function getDobPageSourceAvailability(sourceStatuses, source) {
  const keys = source === "dob_complaints"
    ? ["dobComplaints"]
    : ["dobLegacyViolations", "dobSafetyViolations", "dobEcbViolations"];
  const entries = keys.map((key) => ({ key, status: sourceStatuses?.[key]?.status ?? "unknown" }));
  const available = entries.filter((entry) => entry.status === "retrieved");
  const unavailable = entries.filter((entry) => entry.status === "unavailable" || entry.status === "unknown");
  const notSearched = entries.filter((entry) => entry.status === "not_searched" || entry.status === "not_queried");
  return {
    entries,
    availableCount: available.length,
    unavailableKeys: unavailable.map((entry) => entry.key),
    unavailableCount: unavailable.length,
    notSearchedKeys: notSearched.map((entry) => entry.key),
    allRequestedUnavailable: available.length === 0 && (unavailable.length > 0 || notSearched.length === keys.length),
  };
}

export const NYC_HISTORY_DATASETS = Object.freeze({
  "wvxf-dwi5": { source: "hpd_violations", dateField: "inspectiondate", idField: "violationid" },
  "ygpa-z7cr": { source: "hpd_complaints", dateField: "received_date", idField: "problem_id" },
  "eabe-havv": { source: "dob_complaints", dateField: "date_entered", idField: "complaint_number" },
  "3h2n-5cm9": { source: "dob_enforcement", dateField: "issue_date", idField: "isn_dob_bis_viol" },
  "855j-jady": { source: "dob_enforcement", dateField: "violation_issue_date", idField: "violation_number" },
  "6bgk-3dad": { source: "dob_enforcement", dateField: "issue_date", idField: "ecb_violation_number" },
});

function requestUrl(input) {
  if (input instanceof URL) return new URL(input);
  if (input && typeof input === "object" && "url" in input) return new URL(input.url);
  return new URL(String(input));
}

function isSocrataResource(url) {
  return url.hostname === SOCRATA_HOST && /^\/resource\/[a-z0-9-]+\.json$/i.test(url.pathname);
}

function requestedDataset(url) {
  return url.pathname.split("/").pop()?.replace(/\.json$/i, "") ?? "";
}

function isAllowed(source, dataset) {
  return NYC_HISTORY_DATASETS[dataset]?.source === source;
}

function stableOrder(dataset) {
  const definition = NYC_HISTORY_DATASETS[dataset];
  if (!definition) return null;
  if (dataset === "3h2n-5cm9") return `${definition.dateField} DESC,${definition.idField} ASC,violation_number ASC`;
  if (dataset === "6bgk-3dad") return `${definition.dateField} DESC,${definition.idField} ASC,dob_violation_number ASC`;
  return `${definition.dateField} DESC,${definition.idField} ASC`;
}

function hpdBuildingField(dataset) {
  if (dataset === "wvxf-dwi5") return "buildingid";
  if (dataset === "ygpa-z7cr") return "building_id";
  return null;
}

function matchingBuildingIds(where, field) {
  if (!where || !field) return [];
  const escapedField = field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = where.match(new RegExp(`\\b${escapedField}\\s+in\\s*\\(([^)]+)\\)`, "i"));
  if (!match) return [];
  return [...new Set(match[1].split(",").map((value) => value.trim()).filter((value) => /^\d{1,12}$/.test(value)))];
}

async function discoverHpdBuildingIds(url, { field, init, fetchImpl }) {
  const discoveryUrl = new URL(url);
  discoveryUrl.searchParams.set("$select", field);
  discoveryUrl.searchParams.set("$group", field);
  discoveryUrl.searchParams.set("$order", `${field} ASC`);
  discoveryUrl.searchParams.set("$limit", String(MAX_MATCHED_BUILDINGS));
  discoveryUrl.searchParams.delete("$offset");
  const response = await fetchImpl(discoveryUrl, init);
  if (!response.ok) throw new Error(`NYC Open Data returned HTTP ${response.status} while matching HPD building IDs.`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("NYC Open Data returned an unexpected HPD building-match format.");
  return [...new Set(rows.map((row) => String(row?.[field] ?? "").trim()).filter((id) => /^\d{1,12}$/.test(id)))].slice(0, MAX_MATCHED_BUILDINGS);
}

async function fetchRowsForEachHpdBuilding(url, { field, ids, init, fetchImpl, pageSize = RECORD_PAGE_SIZE }) {
  const pages = await Promise.all(ids.map(async (id) => {
    const scopedUrl = new URL(url);
    scopedUrl.searchParams.set("$where", `${field} = ${id}`);
    scopedUrl.searchParams.set("$limit", String(pageSize));
    scopedUrl.searchParams.set("$offset", "0");
    const response = await fetchImpl(scopedUrl, init);
    if (!response.ok) throw new Error(`NYC Open Data returned HTTP ${response.status} while reading HPD building ${id}.`);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error("NYC Open Data returned an unexpected HPD page format.");
    return rows;
  }));
  return new Response(JSON.stringify(pages.flat()), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Wrap the existing HPD/DOB fetch adapters without changing their source-specific
 * parsing. Initial HPD searches receive up to 25 rows per matched building;
 * later HPD pages are scoped to one verified Building ID. DOB pages stay
 * address/BIN scoped and use stable offset ordering across each agency dataset.
 */
export function createNycSocrataFetch({ mode = "initial", source = null, offset = 0, pageSize = RECORD_PAGE_SIZE, buildingId = null, fetchImpl = fetch } = {}) {
  const capturedRequests = new Map();
  const safeOffset = Number.isInteger(offset) && offset >= 0 && offset <= MAX_HISTORY_OFFSET ? offset : 0;

  const wrappedFetch = async (input, init = {}) => {
    let url;
    try {
      url = requestUrl(input);
    } catch {
      return fetchImpl(input, init);
    }
    if (!isSocrataResource(url)) return fetchImpl(input, init);

    const dataset = requestedDataset(url);
    const definition = NYC_HISTORY_DATASETS[dataset];
    if (!definition) return fetchImpl(input, init);

    if (mode === "lookup") {
      const buildingField = hpdBuildingField(dataset);
      const where = url.searchParams.get("$where");
      // If the monthly HPD building index missed, the connector's daily-source
      // fallback still needs one row per matched building to construct a result.
      // Normal indexed searches already have a buildingid IN (...) predicate and
      // can skip all condition rows during this lightweight DOB BIN lookup.
      if (buildingField && where && !new RegExp(`\\b${buildingField}\\s+in\\s*\\(`, "i").test(where)) {
        const ids = await discoverHpdBuildingIds(url, { field: buildingField, init, fetchImpl });
        if (ids.length) {
          return fetchRowsForEachHpdBuilding(url, { field: buildingField, ids, init, fetchImpl, pageSize: 1 });
        }
      }
      url.searchParams.set("$limit", "0");
      url.searchParams.delete("$offset");
    } else if (mode === "page") {
      if (!isAllowed(source, dataset)) {
        url.searchParams.set("$limit", "0");
        url.searchParams.delete("$offset");
      } else {
        url.searchParams.set("$limit", String(pageSize));
        url.searchParams.set("$offset", String(safeOffset));
        url.searchParams.set("$order", stableOrder(dataset));
        const buildingField = hpdBuildingField(dataset);
        if (buildingField && /^\d{1,12}$/.test(String(buildingId ?? ""))) {
          const existingWhere = url.searchParams.get("$where");
          if (existingWhere) url.searchParams.set("$where", `(${existingWhere}) AND ${buildingField} = ${buildingId}`);
          else url.searchParams.set("$where", `${buildingField} = ${buildingId}`);
        }
        capturedRequests.set(dataset, new URL(url));
      }
    } else {
      url.searchParams.set("$limit", String(pageSize));
      url.searchParams.set("$offset", "0");
      url.searchParams.set("$order", stableOrder(dataset));
      capturedRequests.set(dataset, new URL(url));
      const buildingField = hpdBuildingField(dataset);
      let ids = matchingBuildingIds(url.searchParams.get("$where"), buildingField);
      if (buildingField && ids.length === 0) {
        ids = await discoverHpdBuildingIds(url, { field: buildingField, init, fetchImpl });
      }
      if (buildingField && ids.length > 0) {
        return fetchRowsForEachHpdBuilding(url, { field: buildingField, ids, init, fetchImpl });
      }
    }

    return fetchImpl(url, init);
  };

  return { fetchImpl: wrappedFetch, capturedRequests, mode, source, offset: safeOffset };
}

async function fetchAggregateRows(requestUrlValue, { select, group = null, limit = 50_000, fetchImpl = fetch } = {}) {
  if (!requestUrlValue) return null;
  const url = new URL(requestUrlValue);
  url.searchParams.delete("$order");
  url.searchParams.delete("$offset");
  url.searchParams.delete("$limit");
  url.searchParams.delete("$select");
  url.searchParams.delete("$group");
  url.searchParams.set("$select", select);
  if (group) url.searchParams.set("$group", group);
  url.searchParams.set("$limit", String(limit));
  const headers = { Accept: "application/json" };
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) headers["X-App-Token"] = process.env.NYC_OPEN_DATA_APP_TOKEN;
  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers,
      cache: "force-cache",
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const rows = await response.json();
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
}

function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/** Aggregate counts independently from the 25 visible HPD history rows. */
export async function readHpdSummaryTotals(pagingContext, { fetchImpl = fetch } = {}) {
  const violationRequest = pagingContext?.capturedRequests?.get("wvxf-dwi5");
  const complaintRequest = pagingContext?.capturedRequests?.get("ygpa-z7cr");
  const [violationRows, complaintRows] = await Promise.all([
    fetchAggregateRows(violationRequest, {
      select: "buildingid,violationstatus,class,rentimpairing,count(*) as total",
      group: "buildingid,violationstatus,class,rentimpairing",
      limit: 2_000,
      fetchImpl,
    }),
    fetchAggregateRows(complaintRequest, {
      select: "building_id,complaint_id,count(*) as problem_count",
      group: "building_id,complaint_id",
      limit: 50_000,
      fetchImpl,
    }),
  ]);

  const violationKnown = Boolean(violationRequest && violationRows && violationRows.length < 2_000);
  const complaintKnown = Boolean(complaintRequest && complaintRows && complaintRows.length < 50_000);
  const violationsByBuilding = new Map();
  if (violationKnown) {
    for (const row of violationRows) {
      const id = String(row.buildingid ?? "");
      if (!id) continue;
      const item = violationsByBuilding.get(id) ?? {
        totalViolations: 0,
        openViolations: 0,
        closedViolations: 0,
        openClassBViolations: 0,
        openClassCViolations: 0,
        openRentImpairingViolations: 0,
        informationOrders: 0,
      };
      const total = number(row.total);
      item.totalViolations += total;
      const status = String(row.violationstatus ?? "").trim().toLowerCase();
      const classCode = String(row.class ?? "").trim().toUpperCase();
      const rentImpairing = (["y", "yes", "true", "1"].includes(String(row.rentimpairing ?? "").trim().toLowerCase()));
      if (status === "open") {
        item.openViolations += total;
        if (classCode === "B") item.openClassBViolations += total;
        if (classCode === "C") item.openClassCViolations += total;
        if (rentImpairing) item.openRentImpairingViolations += total;
      }
      if (status === "closed" || status === "close") item.closedViolations += total;
      if (classCode === "I") item.informationOrders += total;
      violationsByBuilding.set(id, item);
    }
  }

  const complaintsByBuilding = new Map();
  if (complaintKnown) {
    for (const row of complaintRows) {
      const id = String(row.building_id ?? "");
      if (!id) continue;
      const item = complaintsByBuilding.get(id) ?? { complaints: 0, complaintProblems: 0 };
      const problems = number(row.problem_count);
      item.complaintProblems += problems;
      // One row per distinct complaint ID; when an ID is absent, retain the
      // problem-row count as the conservative fallback, matching the UI rule.
      item.complaints += row.complaint_id === null || row.complaint_id === undefined || row.complaint_id === "" ? problems : 1;
      complaintsByBuilding.set(id, item);
    }
  }

  return {
    violations: {
      known: violationKnown,
      recordCount: violationKnown ? violationRows.reduce((sum, row) => sum + number(row.total), 0) : null,
      byBuilding: violationsByBuilding,
    },
    complaints: {
      known: complaintKnown,
      recordCount: complaintKnown ? complaintRows.reduce((sum, row) => sum + number(row.problem_count), 0) : null,
      byBuilding: complaintsByBuilding,
    },
  };
}

/** Retrieve all-time DOB row counts without downloading all underlying rows. */
export async function readDobSourceTotals(pagingContext, { fetchImpl = fetch } = {}) {
  const totals = new Map();
  const datasetIds = ["eabe-havv", "3h2n-5cm9", "855j-jady", "6bgk-3dad"];
  await Promise.all(datasetIds.map(async (dataset) => {
    const request = pagingContext?.capturedRequests?.get(dataset);
    if (!request) return;
    const rows = await fetchAggregateRows(request, { select: "count(*) as total", limit: 1, fetchImpl });
    if (rows?.length && rows[0].total !== undefined) totals.set(dataset, number(rows[0].total));
  }));
  return totals;
}
