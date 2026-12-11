import { stripSubaddressDetails } from "../../geocoding/subaddress-normalize.mjs";

/**
 * New Jersey read-only parcel and construction-permit lookup.
 *
 * The parcel layer supplies the address -> MOD-IV parcel relationship.
 * NJ DCA's monthly construction-permit dataset has no street addresses, so
 * permit rows are joined only by the official four-digit Treasury/MOD-IV
 * municipality code plus exact tax block and lot. DCA's separate `comu`
 * field is its own municipality code and is deliberately not used for joins.
 *
 * This is permit/certificate history, NOT a complaint, inspection, or
 * code-violation history. Owner and mailing-address fields are never queried.
 */
export const NJ_PARCEL_SOURCE = {
  id: "njgin-parcels-modiv",
  title: "NJGIN Statewide Parcels and MOD-IV",
  layerUrl: "https://services2.arcgis.com/XVOqAjTOJ5P6ngMu/ArcGIS/rest/services/Parcels_Composite_NJ_WM/FeatureServer/0",
  queryUrl: "https://services2.arcgis.com/XVOqAjTOJ5P6ngMu/ArcGIS/rest/services/Parcels_Composite_NJ_WM/FeatureServer/0/query",
  officialUrl: "https://www.nj.gov/njgin/edata/parcels/",
};

export const NJ_DCA_PERMIT_SOURCE = {
  id: "nj-dca-construction-permits",
  title: "New Jersey DCA Construction Permit Data",
  apiUrl: "https://data.nj.gov/resource/w9se-dmra.json",
  officialUrl: "https://data.nj.gov/Reference-Data/NJ-Construction-Permit-Data/w9se-dmra",
};

export const NJ_BHI_SOURCE_LINKS = {
  housingInspection: "https://www.nj.gov/dca/codes/offices/housinginspection.shtml",
  servicePortal: "https://serviceportal.dca.nj.gov/",
  propertySearch: "https://serviceportal.dca.nj.gov/ultra-bhi-home/ultra-bhi-propertysearch/",
  opraPropertyList: "https://app.powerbigov.us/view?r=eyJrIjoiZmI2MzIxZDEtN2UwNi00M2VlLWJiZjgtNTMzMTExYjc3YzgyIiwidCI6IjUwNzZjM2QxLTM4MDItNGI5Zi1iMzZhLWUwYTQxYmQ2NDJhNyJ9",
  municipalRecordsRule: "https://www.nj.gov/dca/codes/codreg/pdf_regs/njac_5_23_4.pdf#page=27",
  opraGuidance: "https://www.nj.gov/grc/",
};

export const NJ_SOURCE_LINKS = {
  parcels: NJ_PARCEL_SOURCE.officialUrl,
  constructionPermits: NJ_DCA_PERMIT_SOURCE.officialUrl,
  housingInspection: NJ_BHI_SOURCE_LINKS.housingInspection,
  servicePortal: NJ_BHI_SOURCE_LINKS.servicePortal,
  bhiPropertySearch: NJ_BHI_SOURCE_LINKS.propertySearch,
  opraPropertyList: NJ_BHI_SOURCE_LINKS.opraPropertyList,
  municipalRecordsRule: NJ_BHI_SOURCE_LINKS.municipalRecordsRule,
  opraGuidance: NJ_BHI_SOURCE_LINKS.opraGuidance,
};

const REQUEST_TIMEOUT_MS = 12_000;
const PARCEL_CACHE_SECONDS = 900;
const PERMIT_CACHE_SECONDS = 3_600;
const MAX_PARCELS = 50;
const MAX_FALLBACK_PARCELS = 250;
const MAX_PERMITS = 150;

// Do not add OWNER_NAME, ST_ADDRESS, CITY_STATE, or owner mailing fields.
const PARCEL_OUT_FIELDS = [
  "OBJECTID", "PAMS_PIN", "PCL_MUN", "PCLBLOCK", "PCLLOT", "PCLQCODE",
  "PIN_NODUP", "GIS_PIN", "CD_CODE", "PROP_CLASS", "COUNTY", "MUN_NAME",
  "PROP_LOC", "YR_CONSTR", "DWELL", "COMM_DWELL", "PCLLASTUPD",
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

function normalizeText(value) {
  return clean(value).toUpperCase().replace(/[.,]/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeMunicipality(value) {
  return normalizeText(value)
    .replace(/^(?:CITY|TOWN|BOROUGH|BORO|TOWNSHIP|TWP) OF\s+/, "")
    .replace(/\s+(?:BOROUGH|BORO|TOWNSHIP|TWP)$/, "")
    .trim();
}

function canonicalStreet(value) {
  const tokens = normalizeText(value).split(" ").filter(Boolean);
  if (tokens.length > 1) {
    const last = tokens[tokens.length - 1];
    tokens[tokens.length - 1] = STREET_EXPANSIONS.get(last) ?? last;
  }
  return tokens.join(" ");
}

function streetSearchVariants(street) {
  const canonical = canonicalStreet(street);
  const tokens = canonical.split(" ");
  const final = tokens[tokens.length - 1];
  const abbreviated = STREET_SUFFIXES.get(final);
  const variants = [canonical];
  if (abbreviated) variants.push([...tokens.slice(0, -1), abbreviated].join(" "));
  return [...new Set(variants)];
}

/**
 * Parse a full NJ street address with a municipality. The municipality is
 * required because PROP_LOC is not globally unique and the parcel service's
 * actual property situs address is PROP_LOC (not the owner's mailing address).
 */
export function parseNewJerseyAddress(query) {
  if (typeof query !== "string") return null;
  const raw = stripSubaddressDetails(query);
  if (!raw) return null;
  const fragments = raw.split(/[,;]/).map((part) => part.trim()).filter(Boolean);
  let firstLine = "";
  let municipalityFragment = "";

  if (fragments.length >= 2) {
    firstLine = fragments[0];
    municipalityFragment = fragments.slice(1).join(" ");
  } else {
    // Accept mobile/manual entry without commas, e.g. "475 Grand Ave Palisades Park NJ".
    let withoutState = raw.replace(/\s+(?:NJ|NEW JERSEY)\s*$/i, " ").trim();
    const zipMatch = withoutState.match(/\b(\d{5})(?:-\d{4})?\s*$/);
    const zip = zipMatch?.[1] ?? null;
    if (zipMatch) withoutState = withoutState.slice(0, zipMatch.index).trim();
    withoutState = withoutState.replace(/\s+(?:NJ|NEW JERSEY)\s*$/i, " ").trim();
    const tokens = withoutState.split(/\s+/).filter(Boolean);
    const suffixTokens = new Set([...STREET_SUFFIXES.keys(), ...STREET_EXPANSIONS.keys()]);
    let suffixIndex = -1;
    for (let index = tokens.length - 2; index >= 2; index -= 1) {
      if (suffixTokens.has(normalizeText(tokens[index]))) {
        suffixIndex = index;
        break;
      }
    }
    if (suffixIndex < 2 || suffixIndex >= tokens.length - 1) return null;
    firstLine = tokens.slice(0, suffixIndex + 1).join(" ");
    municipalityFragment = tokens.slice(suffixIndex + 1).join(" ");
    if (zip) municipalityFragment += ` ${zip}`;
  }

  firstLine = firstLine.replace(/\s+(?:APT|APARTMENT|UNIT|STE|SUITE|FL|FLOOR|#)\s*[A-Z0-9-]+$/i, "").trim();
  const addressMatch = firstLine.match(/^(\d+[A-Z]?(?:-\d+[A-Z]?)?)\s+(.+)$/i);
  if (!addressMatch) return null;

  const municipalityText = municipalityFragment
    .replace(/\b(?:NJ|NEW JERSEY)\b/ig, " ")
    .replace(/\b\d{5}(?:-\d{4})?\b/g, " ")
    .trim();
  const municipality = normalizeMunicipality(municipalityText);
  if (!municipality || municipality.length < 2) return null;
  if (/^(?:BERGEN|HUDSON|ESSEX|PASSAIC|MIDDLESEX|MORRIS|UNION|SOMERSET|MONMOUTH|OCEAN|ATLANTIC|CAMDEN|BURLINGTON|GLOUCESTER|SALEM|CUMBERLAND|CAPE MAY|WARREN|SUSSEX|HUNTERDON|MERCER) COUNTY$/.test(municipality)) return null;

  const zip = (raw.match(/\b(\d{5})(?:-\d{4})?\b/) ?? [])[1] ?? null;
  const houseNumber = addressMatch[1].toUpperCase();
  const street = normalizeText(addressMatch[2]);
  if (!street || street.length < 2) return null;

  return {
    houseNumber,
    street,
    streetVariants: streetSearchVariants(street),
    municipality,
    zip,
    displayAddress: `${firstLine}, ${municipality}${zip ? `, NJ ${zip}` : ", NJ"}`,
  };
}

/** Build a parameter-safe ArcGIS WHERE expression. */
export function buildNewJerseyParcelWhere(parsed) {
  if (!parsed?.houseNumber || !parsed?.municipality || !Array.isArray(parsed.streetVariants) || !parsed.streetVariants.length) {
    throw new TypeError("A parsed New Jersey street address and municipality are required.");
  }
  const municipality = `UPPER(MUN_NAME) LIKE ${sqlString(`%${parsed.municipality}%`)}`;
  const street = parsed.streetVariants.map((variant) =>
    `UPPER(PROP_LOC) LIKE ${sqlString(`${parsed.houseNumber} ${variant}%`)}`,
  );
  return `${municipality} AND (${street.join(" OR ")})`;
}

function mapParcel(attributes) {
  const address = clean(attributes.PROP_LOC);
  const municipality = clean(attributes.MUN_NAME);
  // GIS_PIN encodes the MOD-IV tax parcel components, including qualifier.
  // PIN_NODUP can contain the repeated-value marker XXXNLL and is not a safe
  // primary identifier in that case.
  const pinNoDup = clean(attributes.PIN_NODUP);
  const parcelId = clean(attributes.GIS_PIN)
    || (pinNoDup && pinNoDup !== "XXXNLL" ? pinNoDup : "")
    || clean(attributes.PAMS_PIN)
    || clean(attributes.OBJECTID);
  const cdCode = clean(attributes.CD_CODE);
  const block = clean(attributes.PCLBLOCK);
  const lot = clean(attributes.PCLLOT);
  if (!address || !municipality || !parcelId || !cdCode || !block || !lot) return null;
  return {
    id: `nj-${parcelId}`,
    parcelId,
    pamsPin: clean(attributes.PAMS_PIN) || null,
    gisPin: clean(attributes.GIS_PIN) || null,
    municipalityCode: cdCode,
    block,
    lot,
    qualifier: clean(attributes.PCLQCODE) || null,
    address,
    county: clean(attributes.COUNTY) || null,
    municipality,
    propertyClass: clean(attributes.PROP_CLASS) || null,
    yearBuilt: clean(attributes.YR_CONSTR) || null,
    residentialDwellings: clean(attributes.DWELL) || null,
    commercialDwellings: clean(attributes.COMM_DWELL) || null,
    parcelUpdatedAt: attributes.PCLLASTUPD ?? null,
    sourceObjectId: clean(attributes.OBJECTID) || null,
  };
}

function parcelMatchesAddressAndMunicipality(parcel, parsed) {
  if (!parcel || normalizeMunicipality(parcel.municipality) !== parsed.municipality) return false;
  const situs = normalizeText(parcel.address);
  return parsed.streetVariants.some((variant) => situs.startsWith(`${parsed.houseNumber} ${normalizeText(variant)}`));
}

function buildPermitGroups(parcels) {
  const groups = new Map();
  for (const parcel of parcels) {
    const municipalityCode = clean(parcel.municipalityCode);
    const block = clean(parcel.block);
    const lot = clean(parcel.lot);
    if (!/^\d{4}$/.test(municipalityCode) || !block || !lot) continue;
    const key = `${municipalityCode}|${block}|${lot}`;
    if (!groups.has(key)) groups.set(key, { municipalityCode, block, lot, parcelIds: [] });
    groups.get(key).parcelIds.push(parcel.parcelId);
  }
  return [...groups.values()];
}

/**
 * Build DCA SoQL using Treasury MOD-IV code + exact tax block + lot.
 * DCA `comu` is a different code and is never a join key.
 */
export function buildNewJerseyPermitWhere(parcels) {
  const groups = buildPermitGroups(parcels);
  if (!groups.length) return null;
  return groups.map((group) =>
    `(treasurycode = ${sqlString(group.municipalityCode)} AND block = ${sqlString(group.block)} AND lot = ${sqlString(group.lot)})`,
  ).join(" OR ");
}

function mapPermit(row) {
  const comu = clean(row.comu);
  const recordId = clean(row.recordid);
  if (!comu || !recordId) return null;
  return {
    id: `${comu}:${recordId}`,
    dcaMunicipalityCode: comu,
    recordId,
    municipalityCode: clean(row.treasurycode) || null,
    municipality: [clean(row.muniname), clean(row.munitype)].filter(Boolean).join(" ") || null,
    county: clean(row.county) || null,
    block: clean(row.block) || null,
    lot: clean(row.lot) || null,
    permitNumber: clean(row.permitno) || null,
    sourceStatus: clean(row.status) || null,
    statusDescription: clean(row.permitstatusdesc) || null,
    permitDate: clean(row.permitdate) || null,
    certificateDate: clean(row.certdate) || null,
    permitType: clean(row.permittype) || null,
    permitTypeDescription: clean(row.permittypedesc) || null,
    sourceUrl: buildPermitRecordUrl(comu, recordId),
  };
}

function buildPermitRecordUrl(comu, recordId) {
  const url = new URL(NJ_DCA_PERMIT_SOURCE.apiUrl);
  url.searchParams.set("$where", `comu = ${sqlString(comu)} AND recordid = ${sqlString(recordId)}`);
  url.searchParams.set("$limit", "1");
  return url.toString();
}

async function fetchJson(url, options, fetchImpl, label) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let response;
    try {
      response = await fetchImpl(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "force-cache",
        ...options,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      const timeout = error?.name === "TimeoutError" || error?.name === "AbortError";
      throw new Error(timeout ? `${label} request timed out.` : `Could not reach ${label}.`);
    }
    if ([429, 502, 503, 504].includes(response.status) && attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      continue;
    }
    if (!response.ok) throw new Error(`${label} returned HTTP ${response.status}.`);
    const payload = await response.json();
    if (payload?.error) throw new Error(clean(payload.error.message) || `${label} returned an error.`);
    return payload;
  }
  throw new Error(`${label} is temporarily unavailable.`);
}

async function fetchParcelFeatures(parsed, fetchImpl) {
  async function runQuery(where, limit) {
    const url = new URL(NJ_PARCEL_SOURCE.queryUrl);
    const params = {
      f: "json",
      where,
      outFields: PARCEL_OUT_FIELDS,
      returnGeometry: "false",
      orderByFields: "PROP_LOC ASC",
      resultRecordCount: String(limit),
    };
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    const payload = await fetchJson(url, { next: { revalidate: PARCEL_CACHE_SECONDS } }, fetchImpl, "NJGIN parcel service");
    if (!Array.isArray(payload?.features)) throw new Error("NJGIN returned an unexpected parcel response.");
    return payload.features;
  }

  const primary = await runQuery(buildNewJerseyParcelWhere(parsed), MAX_PARCELS);
  const primaryMatches = primary.filter((feature) => parcelMatchesAddressAndMunicipality(mapParcel(feature?.attributes ?? {}), parsed));
  if (primaryMatches.length) return { features: primaryMatches, strategy: "municipality_and_address", truncated: primary.length >= MAX_PARCELS };

  // Some NJGIN municipality names contain prefixes/suffixes that defeat the first
  // LIKE predicate. Retry by situs street only, then enforce exact municipality
  // equality in application code. Never fall back to a different town's match.
  const streetOnly = parsed.streetVariants.map((variant) =>
    `UPPER(PROP_LOC) LIKE ${sqlString(`${parsed.houseNumber} ${variant}%`)}`,
  ).join(" OR ");
  const fallback = await runQuery(`(${streetOnly})`, MAX_FALLBACK_PARCELS);
  const fallbackParcels = fallback.map((feature) => ({ feature, parcel: mapParcel(feature?.attributes ?? {}) }))
    .filter(({ parcel }) => parcelMatchesAddressAndMunicipality(parcel, parsed));
  return {
    features: fallbackParcels.map(({ feature }) => feature),
    strategy: "street_fallback_exact_municipality",
    truncated: fallback.length >= MAX_FALLBACK_PARCELS,
  };
}

async function fetchDcaPermits(parcels, fetchImpl) {
  const where = buildNewJerseyPermitWhere(parcels);
  if (!where) return { rows: [], searched: false };
  const url = new URL(NJ_DCA_PERMIT_SOURCE.apiUrl);
  url.searchParams.set("$select", [
    "comu", "treasurycode", "muniname", "munitype", "county", "recordid", "block", "lot",
    "permitno", "status", "permitstatusdesc", "permitdate", "certdate", "permittype", "permittypedesc",
  ].join(","));
  url.searchParams.set("$where", where);
  url.searchParams.set("$order", "permitdate DESC");
  url.searchParams.set("$limit", String(MAX_PERMITS));
  const rows = await fetchJson(url, { next: { revalidate: PERMIT_CACHE_SECONDS } }, fetchImpl, "NJ DCA construction-permit dataset");
  if (!Array.isArray(rows)) throw new Error("NJ DCA returned an unexpected construction-permit response.");
  return { rows, searched: true };
}

function resultSource(id, title, status, recordCount, error = null, truncated = false) {
  return { id, title, status, recordCount, error, truncated };
}

const LIMITATIONS = [
  "This New Jersey search joins NJGIN parcel records to the NJ DCA construction-permit dataset by the four-digit MOD-IV/Treasury municipality code, exact block, and exact lot. The DCA dataset does not contain street addresses.",
  "Construction permits and certificates are not building complaints, confirmed code violations, inspection reports, or proof of current property conditions.",
  "NJ DCA says its raw monthly permit data is not guaranteed complete or accurate, comes from most but not all municipalities, has not been reviewed for the most recent two months, and is purged after 60 months.",
  "The DCA records do not contain work descriptions, owner names, or street addresses. Condo/unit qualifiers are not present in the DCA join key; a matched permit may describe the overall tax lot and is not attributed to a specific unit.",
  "Ownr limits each NJ parcel response to 50 municipality-scoped matches, uses a street-only fallback capped at 250 rows when needed, and requests at most 150 DCA permits per lookup. A source cap is disclosed as partial; it is not a complete-history guarantee.",
  "A missing DCA match does not establish that no permit, complaint, inspection, or violation exists. Municipality-held files may contain additional permit applications, inspection reports, correspondence, and enforcement records.",
];

/** Search a NJ address against statewide parcels and the DCA permits dataset. */
export async function searchNewJerseyPropertyAddress(query, options = {}) {
  const parsed = parseNewJerseyAddress(query);
  if (!parsed) {
    return {
      status: "invalid_query",
      region: "new_jersey",
      query: clean(query),
      message: "Enter a New Jersey street address followed by its municipality, for example: 123 Main Street, Fort Lee, NJ 07024.",
      observedAt: new Date().toISOString(),
      properties: [],
      permits: [],
      sources: {},
      sourceLinks: NJ_SOURCE_LINKS,
      limitations: LIMITATIONS,
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const observedAt = new Date().toISOString();
  let features;
  let parcelTruncated = false;
  try {
    const parcelLookup = await fetchParcelFeatures(parsed, fetchImpl);
    features = parcelLookup.features;
    parcelTruncated = parcelLookup.truncated;
  } catch (error) {
    return {
      status: "source_unavailable",
      region: "new_jersey",
      query: parsed.displayAddress,
      message: error instanceof Error ? error.message : "NJGIN parcel lookup is unavailable.",
      observedAt,
      properties: [],
      permits: [],
      sources: {
        njginParcels: resultSource(NJ_PARCEL_SOURCE.id, NJ_PARCEL_SOURCE.title, "unavailable", 0, error instanceof Error ? error.message : "Source unavailable."),
      },
      sourceLinks: NJ_SOURCE_LINKS,
      limitations: LIMITATIONS,
    };
  }

  const parcelRows = features.map((feature) => mapParcel(feature?.attributes ?? {})).filter(Boolean);
  const uniqueParcels = [...new Map(parcelRows.map((parcel) => [parcel.parcelId, parcel])).values()];
  const parcelSource = resultSource(
    NJ_PARCEL_SOURCE.id,
    NJ_PARCEL_SOURCE.title,
    "retrieved",
    uniqueParcels.length,
    null,
    parcelTruncated,
  );

  if (!uniqueParcels.length) {
    return {
      status: "not_found",
      region: "new_jersey",
      query: parsed.displayAddress,
      message: "NJGIN did not return a parcel match for this address and municipality. Check the address spelling or use the official NJGIN parcel search.",
      observedAt,
      properties: [],
      permits: [],
      sources: { njginParcels: parcelSource },
      sourceLinks: NJ_SOURCE_LINKS,
      limitations: LIMITATIONS,
    };
  }

  let permits = [];
  let permitSource;
  try {
    const permitResult = await fetchDcaPermits(uniqueParcels, fetchImpl);
    permits = [...new Map(permitResult.rows.map(mapPermit).filter(Boolean).map((record) => [record.id, record])).values()];
    permits.sort((a, b) => new Date(b.certificateDate || b.permitDate || 0).getTime() - new Date(a.certificateDate || a.permitDate || 0).getTime());
    permitSource = resultSource(
      NJ_DCA_PERMIT_SOURCE.id,
      NJ_DCA_PERMIT_SOURCE.title,
      permitResult.searched ? "retrieved" : "not_searched",
      permits.length,
      null,
      permitResult.rows.length >= MAX_PERMITS,
    );
  } catch (error) {
    permitSource = resultSource(
      NJ_DCA_PERMIT_SOURCE.id,
      NJ_DCA_PERMIT_SOURCE.title,
      "unavailable",
      0,
      error instanceof Error ? error.message : "The NJ DCA permit dataset could not be queried.",
    );
  }

  return {
    status: "partial",
    region: "new_jersey",
    query: parsed.displayAddress,
    observedAt,
    properties: uniqueParcels,
    permits,
    sources: { njginParcels: parcelSource, njDcaPermits: permitSource },
    sourceLinks: NJ_SOURCE_LINKS,
    limitations: LIMITATIONS,
    truncated: parcelSource.truncated || permitSource.truncated,
    conditionHistory: {
      complaintsAvailableInline: false,
      confirmedViolationsAvailableInline: false,
      inspectionsAvailableInline: false,
      permitHistoryAvailableInline: true,
    },
  };
}
