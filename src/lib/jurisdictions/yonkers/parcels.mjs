/**
 * Yonkers parcel lookup through Westchester County's public ArcGIS layer.
 * This connector verifies parcel/address attributes only. It does not fetch
 * Yonkers building complaints or enforcement records.
 */
export const YONKERS_PARCEL_SOURCE = {
  id: "westchester-yonkers-parcels",
  title: "Westchester County Municipal Tax Parcels — Yonkers layer",
  layerUrl: "https://giswww.westchestergov.com/ArcGIS/rest/services/MunicipalTaxParcels_Query/MapServer/483",
  queryUrl: "https://giswww.westchestergov.com/ArcGIS/rest/services/MunicipalTaxParcels_Query/MapServer/483/query",
};

export const YONKERS_SOURCE_LINKS = {
  violationsRegistry: "https://www.yonkersny.gov/225/Building-Violations-Registry",
  citySquared: "https://citysquared.com/#/app/Yonkers/dashboard/874",
  housingBuildings: "https://www.yonkersny.gov/235/Housing-Code-Enforcement",
  housingComplaintForm: "https://yonkers.seamlessdocs.com/ng/fa/HOUSINGCOMPLAINTFORM",
  propertyViewer: "https://imo.yonkersny.gov/index.aspx",
  propertyClassGuide: "https://www.tax.ny.gov/research/property/assess/manuals/prclas.htm",
  parcelMap: YONKERS_PARCEL_SOURCE.layerUrl,
};

const REQUEST_TIMEOUT_MS = 12_000;
const CACHE_SECONDS = 900;
const MAX_RESULTS = 20;
const OUT_FIELDS = [
  "SBL", "PRINTKEY", "SWIS", "PROPADDRESS", "PROPAPT", "PROPCITY", "PROPZIP",
  "PROPERTYCLASS", "MUNNAME", "CITYTOWN_NAME", "CITYTOWN_SWIS", "STATE", "MUN", "OBJECTID",
].join(",");

const STREET_SUFFIXES = new Map([
  ["AVENUE", "AVE"], ["STREET", "ST"], ["ROAD", "RD"], ["BOULEVARD", "BLVD"],
  ["DRIVE", "DR"], ["PLACE", "PL"], ["LANE", "LN"], ["COURT", "CT"],
  ["PARKWAY", "PKWY"], ["HIGHWAY", "HWY"], ["TERRACE", "TER"], ["CIRCLE", "CIR"],
]);
const STREET_EXPANSIONS = new Map([...STREET_SUFFIXES].map(([long, short]) => [short, long]));

function clean(value) {
  return value === null || value === undefined ? "" : String(value).trim();
}

function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function normalizeStreet(value) {
  return clean(value)
    .toUpperCase()
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Parse a full Yonkers address while dropping city/state/ZIP and apartment text. */
export function parseYonkersAddress(query) {
  if (typeof query !== "string") return null;
  const firstLine = query.split(/[\n,]/)[0].trim();
  const withoutUnit = firstLine.replace(/\s+(?:APT|APARTMENT|UNIT|STE|SUITE|#)\s*[A-Z0-9-]+$/i, "").trim();
  const match = withoutUnit.match(/^(\d+[A-Z]?(?:-\d+[A-Z]?)?)\s+(.+)$/i);
  if (!match) return null;

  const houseNumber = match[1].toUpperCase();
  const street = normalizeStreet(match[2]);
  if (!street || street.length < 2) return null;

  const streetVariants = [street];
  const words = street.split(" ");
  const last = words.at(-1);
  if (STREET_SUFFIXES.has(last)) streetVariants.push([...words.slice(0, -1), STREET_SUFFIXES.get(last)].join(" "));
  else if (STREET_EXPANSIONS.has(last)) streetVariants.push([...words.slice(0, -1), STREET_EXPANSIONS.get(last)].join(" "));

  return {
    houseNumber,
    street,
    streetVariants: [...new Set(streetVariants)],
    displayLine: `${houseNumber} ${street}`,
  };
}

export function buildYonkersParcelWhere(parsed) {
  if (!parsed?.houseNumber || !Array.isArray(parsed.streetVariants) || !parsed.streetVariants.length) {
    throw new TypeError("A parsed Yonkers street address is required.");
  }
  const alternatives = parsed.streetVariants.map((street) =>
    `UPPER(PROPADDRESS) LIKE ${sqlString(`${parsed.houseNumber} ${street}%`)}`,
  );
  return `(${alternatives.join(" OR ")})`;
}

const PROPERTY_CLASS_LABELS = new Map([
  // NYS Department of Taxation and Finance: code 411 = Apartments.
  ["411", "Apartments"],
]);

export function describeYonkersPropertyClass(value) {
  const code = clean(value);
  if (!code) return null;
  return PROPERTY_CLASS_LABELS.get(code) ?? null;
}

function mapParcel(attributes) {
  const propertyClass = clean(attributes.PROPERTYCLASS) || null;
  const parcelId = clean(attributes.SBL) || clean(attributes.PRINTKEY);
  const address = clean(attributes.PROPADDRESS);
  if (!parcelId || !address) return null;

  return {
    id: `yonkers-${parcelId}`,
    parcelId,
    printKey: clean(attributes.PRINTKEY) || null,
    swis: clean(attributes.SWIS) || clean(attributes.CITYTOWN_SWIS) || null,
    address,
    apartment: clean(attributes.PROPAPT) || null,
    city: clean(attributes.PROPCITY) || clean(attributes.MUNNAME) || "Yonkers",
    state: clean(attributes.STATE) || "NY",
    zip: clean(attributes.PROPZIP) || null,
    propertyClass,
    propertyClassLabel: describeYonkersPropertyClass(propertyClass),
    municipality: clean(attributes.MUNNAME) || clean(attributes.CITYTOWN_NAME) || "Yonkers",
    sourceObjectId: clean(attributes.OBJECTID) || null,
  };
}

async function fetchParcelRows(where, fetchImpl) {
  const url = new URL(YONKERS_PARCEL_SOURCE.queryUrl);
  const params = {
    f: "json",
    where,
    outFields: OUT_FIELDS,
    returnGeometry: "false",
    orderByFields: "PROPADDRESS ASC",
    resultRecordCount: String(MAX_RESULTS),
  };
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

  let response;
  try {
    response = await fetchImpl(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "force-cache",
      next: { revalidate: CACHE_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const timeout = error?.name === "TimeoutError" || error?.name === "AbortError";
    throw new Error(timeout ? "Westchester County parcel lookup timed out." : "Could not reach Westchester County's parcel map service.");
  }
  if (!response.ok) throw new Error(`Westchester County parcel service returned HTTP ${response.status}.`);

  const payload = await response.json();
  if (payload?.error) {
    throw new Error(clean(payload.error.message) || "Westchester County parcel service returned an error.");
  }
  if (!Array.isArray(payload?.features)) throw new Error("Westchester County parcel service returned an unexpected response.");
  return payload.features;
}

export async function searchYonkersParcelAddress(query, options = {}) {
  const parsed = parseYonkersAddress(query);
  if (!parsed) {
    return {
      status: "invalid_query",
      message: "Enter a Yonkers street address with a building number and street name.",
      results: [],
      sources: {},
      sourceLinks: YONKERS_SOURCE_LINKS,
      observedAt: new Date().toISOString(),
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const features = await fetchParcelRows(buildYonkersParcelWhere(parsed), fetchImpl);
    const parcels = features.map((feature) => mapParcel(feature?.attributes ?? {})).filter(Boolean);
    const unique = [...new Map(parcels.map((parcel) => [parcel.parcelId, parcel])).values()];
    const source = {
      id: YONKERS_PARCEL_SOURCE.id,
      title: YONKERS_PARCEL_SOURCE.title,
      status: "retrieved",
      recordCount: unique.length,
      truncated: features.length >= MAX_RESULTS,
      error: null,
    };

    return {
      status: unique.length ? "partial" : "not_found",
      region: "yonkers",
      query: parsed.displayLine,
      observedAt: new Date().toISOString(),
      results: unique,
      sources: { yonkersParcels: source },
      limitations: [
        "This lookup verifies the address against Westchester County's Yonkers parcel layer. Parcel data is general reference information, not a survey or title record.",
        "Yonkers building complaints and enforcement history are not available through a documented public address-query API that Ownr can verify. Use the City's official Building Violations Registry and Housing & Buildings portal for the record search.",
        "The City says its public Building Violations Registry is usually updated weekly; inspection data may take up to 21 business days to appear.",
      ],
      sourceLinks: YONKERS_SOURCE_LINKS,
      truncated: features.length >= MAX_RESULTS,
      conditionHistory: {
        status: "official_portal_only",
        complaintHistoryAvailableInline: false,
        violationHistoryAvailableInline: false,
      },
    };
  } catch (error) {
    return {
      status: "source_unavailable",
      region: "yonkers",
      query: parsed.displayLine,
      observedAt: new Date().toISOString(),
      results: [],
      sources: {
        yonkersParcels: {
          id: YONKERS_PARCEL_SOURCE.id,
          title: YONKERS_PARCEL_SOURCE.title,
          status: "unavailable",
          recordCount: 0,
          truncated: false,
          error: error instanceof Error ? error.message : "Parcel lookup failed.",
        },
      },
      message: "Ownr could not verify this address against Westchester County's parcel map. Try the official parcel viewer or search the city building-record portal directly.",
      sourceLinks: YONKERS_SOURCE_LINKS,
    };
  }
}
