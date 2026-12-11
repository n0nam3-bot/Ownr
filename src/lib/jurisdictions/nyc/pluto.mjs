import { parseNycAddress } from "./address-normalize.mjs";
import { describeNycPlutoLandUse } from "../../property-classification.mjs";

export const NYC_PLUTO_SOURCE = {
  id: "nyc-dcp-pluto",
  title: "NYC Department of City Planning — PLUTO tax-lot data",
  datasetId: "64uk-42ks",
  apiUrl: "https://data.cityofnewyork.us/resource/64uk-42ks.json",
  officialUrl: "https://data.cityofnewyork.us/d/64uk-42ks",
};

const CACHE_SECONDS = 86_400;
const REQUEST_TIMEOUT_MS = 12_000;
const MAX_ROWS = 25;
const SOCRATA_SELECT = [
  "borough", "block", "lot", "address", "bldgclass", "landuse", "taxclass",
  "unitsres", "unitstotal", "yearbuilt", "numbldgs", "numfloors", "bbl", "zipcode",
].join(",");

const BOROUGH_CODES = new Map([
  ["MANHATTAN", "MN"], ["BRONX", "BX"], ["BROOKLYN", "BK"],
  ["QUEENS", "QN"], ["STATEN ISLAND", "SI"],
]);
const BOROUGH_LABELS = new Map([
  ["MN", "Manhattan"], ["BX", "Bronx"], ["BK", "Brooklyn"],
  ["QN", "Queens"], ["SI", "Staten Island"],
]);

function clean(value) {
  return value === null || value === undefined ? "" : String(value).trim();
}
function quote(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}
function normalizeAddress(value) {
  return clean(value).toUpperCase().replace(/[.,]/g, " ").replace(/\s+/g, " ").trim();
}
function buildAddressPatterns(parsed) {
  const patterns = [];
  for (const street of parsed.streetVariants) {
    const normalizedStreet = normalizeAddress(street);
    patterns.push(`${parsed.houseNumber} ${normalizedStreet}`);
    // PLUTO can store an address range on one tax lot, such as 100-104 MAIN ST.
    // Allow a numeric low/high range only when the searched number is simple;
    // hyphenated Queens house numbers are matched literally instead.
    if (/^\d+$/.test(parsed.houseNumber)) patterns.push(`${parsed.houseNumber}-% ${normalizedStreet}`);
  }
  return [...new Set(patterns)];
}

export function buildNycPlutoWhere(parsed) {
  if (!parsed?.houseNumber || !parsed?.streetVariants?.length) {
    throw new TypeError("A parsed NYC street address is required for PLUTO lookup.");
  }
  const addressPredicates = buildAddressPatterns(parsed).map((candidate) =>
    `upper(address) LIKE ${quote(`${candidate}%`)}`,
  );
  const parts = [`(${addressPredicates.join(" OR ")})`];
  const boroughCode = BOROUGH_CODES.get(clean(parsed.borough).toUpperCase());
  if (boroughCode) parts.push(`borough = ${quote(boroughCode)}`);
  if (parsed.zip) parts.push(`zipcode = ${quote(parsed.zip)}`);
  return parts.join(" AND ");
}

function addressMatches(rowAddress, parsed) {
  const actual = normalizeAddress(rowAddress);
  if (!actual) return false;
  const streetVariants = parsed.streetVariants.map(normalizeAddress);
  const exactPrefix = `${parsed.houseNumber} `;
  if (actual.startsWith(exactPrefix)) {
    const remainder = actual.slice(exactPrefix.length);
    return streetVariants.some((street) => remainder === street);
  }
  // A tax lot may have an address range. Only associate the queried house
  // number when it is the range's low endpoint and the street matches exactly.
  if (/^\d+$/.test(parsed.houseNumber)) {
    const match = actual.match(/^(\d+)-(\d+)\s+(.+)$/);
    if (match && match[1] === parsed.houseNumber) {
      return streetVariants.includes(match[3]);
    }
  }
  return false;
}

function nullableText(value) {
  return value === null || value === undefined || String(value).trim() === "" ? null : String(value).trim();
}
function nullableNumber(value) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function mapRow(row) {
  const boroughCode = clean(row.borough).toUpperCase();
  const landUse = nullableText(row.landuse);
  return {
    id: `pluto-${boroughCode}-${clean(row.block)}-${clean(row.lot)}`,
    boroughCode,
    borough: BOROUGH_LABELS.get(boroughCode) ?? boroughCode,
    block: nullableText(row.block),
    lot: nullableText(row.lot),
    bbl: nullableText(row.bbl),
    address: nullableText(row.address),
    buildingClass: nullableText(row.bldgclass),
    landUse,
    landUseLabel: describeNycPlutoLandUse(landUse) ?? (landUse ? `Land-use code ${landUse}` : "Not classified"),
    taxClass: nullableText(row.taxclass),
    residentialUnits: nullableNumber(row.unitsres),
    totalUnits: nullableNumber(row.unitstotal),
    yearBuilt: nullableNumber(row.yearbuilt),
    buildingCount: nullableNumber(row.numbldgs),
    floors: nullableNumber(row.numfloors),
    zip: nullableText(row.zipcode),
    sourceUrl: NYC_PLUTO_SOURCE.officialUrl,
  };
}

function sourceStatus(status, recordCount, error = null, truncated = false) {
  return {
    id: NYC_PLUTO_SOURCE.id,
    title: NYC_PLUTO_SOURCE.title,
    status,
    recordCount,
    countKnown: false,
    truncated,
    error,
  };
}

export const NYC_PLUTO_LIMITATIONS = [
  "PLUTO is a Department of City Planning tax-lot dataset, not a live occupancy, tenant, business-license, complaint, inspection, or violation database.",
  "One tax lot can contain multiple structures or uses. Its classification, building class, and unit totals describe the tax lot and must not be attributed to a particular apartment, storefront, or business tenant.",
  "PLUTO is updated quarterly. Year-built and unit fields are tax-lot attributes and may lag changes or permit activity.",
  "PLUTO does not provide owner names in this integration. Owner and ownership fields are deliberately excluded from every query.",
  "A PLUTO match supplements NYC DOB address-based history. HPD results remain limited to HPD's housing jurisdiction; a missing HPD building match is not a no-history result.",
];

/** Search the official NYC DCP tax-lot dataset for an address/property-use profile. */
export async function searchNycPlutoAddress(query, options = {}) {
  const parsed = parseNycAddress(query);
  if (!parsed) {
    return {
      status: "invalid_query",
      query: clean(query),
      observedAt: new Date().toISOString(),
      results: [],
      source: sourceStatus("not_searched", 0),
      limitations: NYC_PLUTO_LIMITATIONS,
      sourceUrl: NYC_PLUTO_SOURCE.officialUrl,
    };
  }

  // PLUTO is keyed by tax lot and the same street address may occur in more
  // than one borough. Do not return ambiguous citywide matches without a
  // borough or ZIP that the parser can use to constrain the source query.
  if (!parsed.borough && !parsed.zip) {
    return {
      status: "locality_required",
      query: parsed.originalQuery,
      observedAt: new Date().toISOString(),
      results: [],
      source: sourceStatus("not_searched", 0, "Add the NYC borough or a five-digit ZIP code to identify the correct tax lot."),
      limitations: NYC_PLUTO_LIMITATIONS,
      sourceUrl: NYC_PLUTO_SOURCE.officialUrl,
      message: "Add the NYC borough or a five-digit ZIP code to identify the correct tax lot.",
    };
  }

  const url = new URL(NYC_PLUTO_SOURCE.apiUrl);
  url.searchParams.set("$select", SOCRATA_SELECT);
  url.searchParams.set("$where", buildNycPlutoWhere(parsed));
  url.searchParams.set("$order", "borough ASC, block ASC, lot ASC");
  url.searchParams.set("$limit", String(MAX_ROWS));
  const headers = { Accept: "application/json" };
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) headers["X-App-Token"] = process.env.NYC_OPEN_DATA_APP_TOKEN;

  try {
    const response = await (options.fetchImpl ?? fetch)(url, {
      method: "GET",
      headers,
      cache: "force-cache",
      next: { revalidate: CACHE_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`NYC PLUTO returned HTTP ${response.status}.`);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error("NYC PLUTO returned an unexpected response.");
    const results = rows
      .filter((row) => addressMatches(row.address, parsed))
      .filter((row) => !BOROUGH_CODES.has(clean(parsed.borough).toUpperCase()) || clean(row.borough).toUpperCase() === BOROUGH_CODES.get(clean(parsed.borough).toUpperCase()))
      .map(mapRow);
    return {
      status: "success",
      query: parsed.originalQuery,
      observedAt: new Date().toISOString(),
      results,
      source: sourceStatus("retrieved", results.length, null, rows.length >= MAX_ROWS),
      limitations: NYC_PLUTO_LIMITATIONS,
      sourceUrl: NYC_PLUTO_SOURCE.officialUrl,
    };
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    const message = timedOut
      ? "NYC PLUTO property classification data timed out. DOB/HPD condition searches are reported separately."
      : error instanceof Error ? error.message : "NYC PLUTO property data is unavailable.";
    return {
      status: "source_unavailable",
      query: parsed.originalQuery,
      observedAt: new Date().toISOString(),
      results: [],
      source: sourceStatus("unavailable", 0, message),
      limitations: NYC_PLUTO_LIMITATIONS,
      sourceUrl: NYC_PLUTO_SOURCE.officialUrl,
      message,
    };
  }
}
