import { parseNycAddress, normalizeBorough } from "./address-normalize.mjs";

const SOCRATA_BASE = "https://data.cityofnewyork.us/resource";
const REQUEST_TIMEOUT_MS = 12_000;
const SOURCE_CACHE_SECONDS = 600;
const INITIAL_PAGE_SIZE = 25;
const RETRYABLE_HTTP = new Set([429, 502, 503, 504]);
const ORDINAL_STREET_TOKENS = new Map([
  ["FIRST", ["1ST", "1"]], ["1ST", ["FIRST", "1"]], ["SECOND", ["2ND", "2"]], ["2ND", ["SECOND", "2"]],
  ["THIRD", ["3RD", "3"]], ["3RD", ["THIRD", "3"]], ["FOURTH", ["4TH", "4"]], ["4TH", ["FOURTH", "4"]],
  ["FIFTH", ["5TH", "5"]], ["5TH", ["FIFTH", "5"]], ["SIXTH", ["6TH", "6"]], ["6TH", ["SIXTH", "6"]],
  ["SEVENTH", ["7TH", "7"]], ["7TH", ["SEVENTH", "7"]], ["EIGHTH", ["8TH", "8"]], ["8TH", ["EIGHTH", "8"]],
  ["NINTH", ["9TH", "9"]], ["9TH", ["NINTH", "9"]], ["TENTH", ["10TH", "10"]], ["10TH", ["TENTH", "10"]],
  ["ELEVENTH", ["11TH", "11"]], ["11TH", ["ELEVENTH", "11"]], ["TWELFTH", ["12TH", "12"]], ["12TH", ["TWELFTH", "12"]],
  ["THIRTEENTH", ["13TH", "13"]], ["13TH", ["THIRTEENTH", "13"]], ["FOURTEENTH", ["14TH", "14"]], ["14TH", ["FOURTEENTH", "14"]],
  ["FIFTEENTH", ["15TH", "15"]], ["15TH", ["FIFTEENTH", "15"]], ["SIXTEENTH", ["16TH", "16"]], ["16TH", ["SIXTEENTH", "16"]],
  ["SEVENTEENTH", ["17TH", "17"]], ["17TH", ["SEVENTEENTH", "17"]], ["EIGHTEENTH", ["18TH", "18"]], ["18TH", ["EIGHTEENTH", "18"]],
  ["NINETEENTH", ["19TH", "19"]], ["19TH", ["NINETEENTH", "19"]], ["TWENTIETH", ["20TH", "20"]], ["20TH", ["TWENTIETH", "20"]],
]);

export const DOB_PROPERTY_DATASETS = {
  dobNowPermits: {
    id: "rbx6-tga4",
    title: "DOB NOW: Build Approved Permits",
    kind: "permit",
    addressMode: "address_or_bin",
    fields: "job_filing_number,work_permit,sequence_number,filing_reason,house_no,street_name,borough,bin,block,lot,work_type,job_description,approved_date,issued_date,expired_date,permit_status",
    order: "issued_date DESC,job_filing_number ASC,sequence_number ASC",
    dateField: "issued_date",
    binField: "bin",
    houseField: "house_no",
    streetField: "street_name",
    boroughField: "borough",
    sourceUrl: "https://data.cityofnewyork.us/d/rbx6-tga4",
  },
  dobBisPermits: {
    id: "ipu4-2q9a",
    title: "DOB BIS Permit Issuance",
    kind: "permit",
    addressMode: "address_or_bin",
    fields: "borough,bin__,house__,street_name,job__,job_type,block,lot,work_type,permit_status,filing_status,permit_type,permit_sequence__,filing_date,issuance_date,expiration_date,permit_si_no",
    order: "issuance_date DESC,permit_si_no ASC",
    dateField: "issuance_date",
    binField: "bin__",
    houseField: "house__",
    streetField: "street_name",
    boroughField: "borough",
    sourceUrl: "https://data.cityofnewyork.us/d/ipu4-2q9a",
  },
  dobLegacyCertificates: {
    id: "bs8b-p36w",
    title: "DOB BIS Certificates of Occupancy",
    kind: "certificate",
    addressMode: "address_or_bin",
    fields: "job_number,job_type,c_o_issue_date,bin_number,borough,house_number,street_name,block,lot,application_status_raw,filing_status_raw,issue_type",
    order: "c_o_issue_date DESC,job_number ASC,bin_number ASC",
    dateField: "c_o_issue_date",
    binField: "bin_number",
    houseField: "house_number",
    streetField: "street_name",
    boroughField: "borough",
    sourceUrl: "https://data.cityofnewyork.us/d/bs8b-p36w",
  },
  dobNowCertificates: {
    id: "pkdm-hqz6",
    title: "DOB NOW Certificates of Occupancy",
    kind: "certificate",
    addressMode: "verified_bin_only",
    // Do not select house_no, street_name, or zip_code: in this dataset those
    // fields refer to the owner/filing representative address, not the subject building.
    fields: "job_filing_name,job_type,bin,block,lot,submitted_date,c_of_o_status,c_of_o_sequence,c_of_o_filing_type,c_of_o_issuance_date",
    order: "c_of_o_issuance_date DESC,job_filing_name ASC,c_of_o_sequence ASC",
    dateField: "c_of_o_issuance_date",
    binField: "bin",
    sourceUrl: "https://data.cityofnewyork.us/d/pkdm-hqz6",
  },
};

export const DOB_PROPERTY_SOURCE_LINKS = Object.fromEntries(
  Object.entries(DOB_PROPERTY_DATASETS).map(([key, source]) => [key, source.sourceUrl]),
);

function text(value) {
  if (value === null || value === undefined) return null;
  const result = String(value).trim();
  return result ? result : null;
}

function quote(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function safeBins(values) {
  return [...new Set((values ?? []).map(text).filter((value) => value && /^\d{7}$/.test(value)))];
}

function sourceStreetVariants(parsed) {
  const variants = new Set(parsed?.streetVariants ?? []);
  for (const street of parsed?.streetVariants ?? []) {
    const tokens = street.split(" ");
    for (let index = 0; index < tokens.length; index += 1) {
      for (const replacement of ORDINAL_STREET_TOKENS.get(tokens[index]) ?? []) {
        const candidate = [...tokens];
        candidate[index] = replacement;
        variants.add(candidate.join(" "));
      }
    }
  }
  return [...variants];
}

function addressWhere(parsed, source) {
  if (!parsed?.borough) return null;
  const street = sourceStreetVariants(parsed)
    .map((value) => `upper(${source.streetField}) = ${quote(value)}`)
    .join(" OR ");
  return `(upper(${source.houseField}) = ${quote(parsed.houseNumber)} AND (${street}) AND upper(${source.boroughField}) = ${quote(parsed.borough)})`;
}

function buildWhere(parsed, source, bins) {
  if (source.addressMode === "verified_bin_only") {
    return bins.length ? `${source.binField} in (${bins.map(quote).join(",")})` : null;
  }
  const clauses = [];
  if (bins.length) clauses.push(`${source.binField} in (${bins.map(quote).join(",")})`);
  const addressClause = addressWhere(parsed, source);
  if (addressClause) clauses.push(addressClause);
  return clauses.length > 1 ? `(${clauses.join(" OR ")})` : clauses[0] ?? null;
}

async function fetchJson(url, fetchImpl) {
  const headers = { Accept: "application/json" };
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) headers["X-App-Token"] = process.env.NYC_OPEN_DATA_APP_TOKEN;
  let response;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetchImpl(url, {
        method: "GET",
        headers,
        cache: "force-cache",
        next: { revalidate: SOURCE_CACHE_SECONDS },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      const timeout = error?.name === "TimeoutError" || error?.name === "AbortError";
      throw new Error(timeout ? "NYC DOB property-record request timed out." : "Could not reach NYC DOB property records.");
    }
    if (response.ok) break;
    if (attempt === 0 && RETRYABLE_HTTP.has(response.status)) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      continue;
    }
    if (response.status === 429) throw new Error("NYC Open Data rate-limited this DOB property-record request.");
    throw new Error(`NYC DOB property records returned HTTP ${response.status}.`);
  }
  const payload = await response.json();
  if (!Array.isArray(payload)) throw new Error("NYC DOB property records returned an unexpected format.");
  return payload;
}

function makeUrl(datasetId, params) {
  const url = new URL(`${SOCRATA_BASE}/${datasetId}.json`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url;
}

function parseCount(rows) {
  const value = rows?.[0]?.total;
  if (value === null || value === undefined || !/^\d+$/.test(String(value))) return null;
  const count = Number(value);
  return Number.isSafeInteger(count) ? count : null;
}

async function readDataset(key, where, fetchImpl) {
  const source = DOB_PROPERTY_DATASETS[key];
  const dataUrl = makeUrl(source.id, {
    $select: source.fields,
    $where: where,
    $order: source.order,
    $limit: String(INITIAL_PAGE_SIZE),
  });
  const countUrl = makeUrl(source.id, { $select: "count(*) as total", $where: where });
  const [dataResult, countResult] = await Promise.allSettled([
    fetchJson(dataUrl, fetchImpl),
    fetchJson(countUrl, fetchImpl),
  ]);
  const count = countResult.status === "fulfilled" ? parseCount(countResult.value) : null;
  if (dataResult.status === "rejected") {
    return {
      rows: [],
      status: {
        id: source.id,
        title: source.title,
        status: "unavailable",
        recordCount: count ?? 0,
        loadedCount: 0,
        countKnown: count !== null,
        truncated: count !== null ? count > 0 : false,
        error: dataResult.reason instanceof Error ? dataResult.reason.message : "Source request failed.",
      },
    };
  }
  const rows = dataResult.value;
  const countKnown = count !== null;
  const recordCount = countKnown ? count : rows.length;
  return {
    rows,
    status: {
      id: source.id,
      title: source.title,
      status: "retrieved",
      recordCount,
      loadedCount: rows.length,
      countKnown,
      truncated: countKnown ? recordCount > rows.length : rows.length >= INITIAL_PAGE_SIZE,
      error: countResult.status === "rejected" ? "The separate all-time count request failed." : null,
    },
  };
}

function notSearched(key, reason) {
  const source = DOB_PROPERTY_DATASETS[key];
  return {
    rows: [],
    status: {
      id: source.id,
      title: source.title,
      status: "not_searched",
      recordCount: 0,
      loadedCount: 0,
      countKnown: false,
      truncated: false,
      error: reason,
    },
  };
}

function normalizeRowBorough(value) {
  return normalizeBorough(value) ?? text(value)?.toUpperCase() ?? null;
}

function rowMatchesAddress(row, source, parsed) {
  if (!parsed?.borough) return false;
  const house = text(row[source.houseField])?.toUpperCase();
  const street = text(row[source.streetField])?.toUpperCase().replace(/[.,]/g, "").replace(/\s+/g, " ");
  const borough = normalizeRowBorough(row[source.boroughField]);
  return house === parsed.houseNumber
    && sourceStreetVariants(parsed).includes(street)
    && borough === parsed.borough;
}

function rowMatchesBins(row, source, bins) {
  const bin = text(row[source.binField]);
  return Boolean(bin && bins.includes(bin));
}

function getRowBin(row, source) {
  const value = text(row[source.binField]);
  return value && /^\d{7}$/.test(value) ? value : null;
}

function detail(label, value) {
  const clean = text(value);
  return clean ? { label, value: clean } : null;
}

function mapPermit(key, row) {
  const source = DOB_PROPERTY_DATASETS[key];
  if (key === "dobNowPermits") {
    const filing = text(row.job_filing_number);
    const permit = text(row.work_permit);
    const sequence = text(row.sequence_number);
    return {
      key: `${key}:${filing ?? "filing"}:${sequence ?? permit ?? "record"}`,
      sourceKey: key,
      sourceId: source.id,
      sourceTitle: source.title,
      kind: "DOB NOW construction permit",
      title: permit ? `Work permit ${permit}` : `DOB NOW filing ${filing ?? "record"}`,
      status: text(row.permit_status),
      date: text(row.issued_date) ?? text(row.approved_date),
      dateLabel: text(row.issued_date) ? "Issued" : "Approved",
      summary: text(row.job_description) ?? text(row.work_type),
      description: text(row.job_description),
      details: [
        detail("DOB filing number", filing),
        detail("Work type", row.work_type),
        detail("Filing reason", row.filing_reason),
        detail("Permit sequence", sequence),
        detail("Approved date", row.approved_date),
        detail("Expiration date", row.expired_date),
        detail("Building Identification Number", row.bin),
        detail("Block / lot", row.block && row.lot ? `${row.block} / ${row.lot}` : null),
      ].filter(Boolean),
      sourceUrl: source.sourceUrl,
    };
  }
  const permitNumber = text(row.permit_si_no);
  const job = text(row.job__);
  return {
    key: `${key}:${permitNumber ?? job ?? "permit"}:${text(row.permit_sequence__) ?? ""}`,
    sourceKey: key,
    sourceId: source.id,
    sourceTitle: source.title,
    kind: "DOB BIS construction permit",
    title: permitNumber ? `Permit ${permitNumber}` : `DOB job ${job ?? "record"}`,
    status: text(row.permit_status) ?? text(row.filing_status),
    date: text(row.issuance_date) ?? text(row.filing_date),
    dateLabel: text(row.issuance_date) ? "Issued" : "Filed",
    summary: text(row.work_type) ?? text(row.permit_type),
    description: null,
    details: [
      detail("DOB job number", job),
      detail("Job type", row.job_type),
      detail("Work type", row.work_type),
      detail("Permit type", row.permit_type),
      detail("Permit sequence", row.permit_sequence__),
      detail("Filing status", row.filing_status),
      detail("Filing date", row.filing_date),
      detail("Expiration date", row.expiration_date),
      detail("Building Identification Number", row.bin__),
      detail("Block / lot", row.block && row.lot ? `${row.block} / ${row.lot}` : null),
    ].filter(Boolean),
    sourceUrl: source.sourceUrl,
  };
}

function mapCertificate(key, row) {
  const source = DOB_PROPERTY_DATASETS[key];
  if (key === "dobNowCertificates") {
    const filing = text(row.job_filing_name);
    const sequence = text(row.c_of_o_sequence);
    return {
      key: `${key}:${filing ?? "filing"}:${sequence ?? ""}`,
      sourceKey: key,
      sourceId: source.id,
      sourceTitle: source.title,
      kind: "DOB NOW Certificate of Occupancy",
      title: `Certificate of Occupancy · ${filing ?? "DOB NOW filing"}`,
      status: text(row.c_of_o_status),
      date: text(row.c_of_o_issuance_date) ?? text(row.submitted_date),
      dateLabel: text(row.c_of_o_issuance_date) ? "Issued" : "Submitted",
      summary: text(row.c_of_o_filing_type) ?? text(row.job_type),
      description: null,
      details: [
        detail("DOB filing number", filing),
        detail("Job type", row.job_type),
        detail("C/O filing type", row.c_of_o_filing_type),
        detail("C/O sequence", sequence),
        detail("Submitted date", row.submitted_date),
        detail("Building Identification Number", row.bin),
        detail("Block / lot", row.block && row.lot ? `${row.block} / ${row.lot}` : null),
      ].filter(Boolean),
      sourceUrl: source.sourceUrl,
    };
  }
  const job = text(row.job_number);
  return {
    key: `${key}:${job ?? "job"}:${text(row.bin_number) ?? ""}`,
    sourceKey: key,
    sourceId: source.id,
    sourceTitle: source.title,
    kind: "DOB BIS Certificate of Occupancy",
    title: `Certificate of Occupancy · ${job ?? "BIS job"}`,
    status: text(row.application_status_raw) ?? text(row.filing_status_raw),
    date: text(row.c_o_issue_date),
    dateLabel: "Issued",
    summary: text(row.issue_type) ?? text(row.job_type),
    description: null,
    details: [
      detail("DOB job number", job),
      detail("Job type", row.job_type),
      detail("Certificate type", row.issue_type),
      detail("Application status", row.application_status_raw),
      detail("Filing status", row.filing_status_raw),
      detail("Building Identification Number", row.bin_number),
      detail("Block / lot", row.block && row.lot ? `${row.block} / ${row.lot}` : null),
    ].filter(Boolean),
    sourceUrl: source.sourceUrl,
  };
}

export async function searchNycDobPropertyRecords(query, options = {}) {
  const parsed = parseNycAddress(query);
  const fetchImpl = options.fetchImpl ?? fetch;
  const inputBins = safeBins(options.buildingBins);
  const emptyResult = {
    status: parsed ? "success" : "invalid_query",
    observedAt: new Date().toISOString(),
    permits: [],
    certificates: [],
    sources: {},
    limitations: [],
    sourceLinks: DOB_PROPERTY_SOURCE_LINKS,
  };
  if (!parsed && inputBins.length === 0) {
    const sources = Object.fromEntries(Object.keys(DOB_PROPERTY_DATASETS).map((key) => [
      key,
      notSearched(key, "A valid NYC address with borough/ZIP or a verified seven-digit Building Identification Number is required." ).status,
    ]));
    return { ...emptyResult, sources, limitations: ["DOB permits and certificates were not searched because the address could not be parsed to a verified NYC locality."] };
  }

  const addressSources = ["dobNowPermits", "dobBisPermits", "dobLegacyCertificates"];
  const whereByKey = Object.fromEntries(addressSources.map((key) => [
    key,
    buildWhere(parsed, DOB_PROPERTY_DATASETS[key], inputBins),
  ]));
  const initialReads = await Promise.all(addressSources.map(async (key) => {
    const where = whereByKey[key];
    return [key, where ? await readDataset(key, where, fetchImpl) : notSearched(key, "A borough-qualified address or verified Building Identification Number is required for this source.")];
  }));
  const reads = Object.fromEntries(initialReads);

  const discoveredBins = safeBins([
    ...inputBins,
    ...addressSources.flatMap((key) => {
      const source = DOB_PROPERTY_DATASETS[key];
      return reads[key].rows
        .filter((row) => rowMatchesBins(row, source, inputBins) || rowMatchesAddress(row, source, parsed))
        .map((row) => getRowBin(row, source));
    }),
  ]);
  const currentCertificateWhere = buildWhere(null, DOB_PROPERTY_DATASETS.dobNowCertificates, discoveredBins);
  reads.dobNowCertificates = currentCertificateWhere
    ? await readDataset("dobNowCertificates", currentCertificateWhere, fetchImpl)
    : notSearched("dobNowCertificates", "DOB NOW Certificates of Occupancy can only be matched through a verified seven-digit building BIN. The source's street and house fields describe the filer/owner address and are not used for property matching.");

  const permitRecords = [
    ...reads.dobNowPermits.rows.filter((row) => rowMatchesBins(row, DOB_PROPERTY_DATASETS.dobNowPermits, inputBins) || rowMatchesAddress(row, DOB_PROPERTY_DATASETS.dobNowPermits, parsed)).map((row) => mapPermit("dobNowPermits", row)),
    ...reads.dobBisPermits.rows.filter((row) => rowMatchesBins(row, DOB_PROPERTY_DATASETS.dobBisPermits, inputBins) || rowMatchesAddress(row, DOB_PROPERTY_DATASETS.dobBisPermits, parsed)).map((row) => mapPermit("dobBisPermits", row)),
  ];
  const certificateRecords = [
    ...reads.dobLegacyCertificates.rows.filter((row) => rowMatchesBins(row, DOB_PROPERTY_DATASETS.dobLegacyCertificates, inputBins) || rowMatchesAddress(row, DOB_PROPERTY_DATASETS.dobLegacyCertificates, parsed)).map((row) => mapCertificate("dobLegacyCertificates", row)),
    ...reads.dobNowCertificates.rows.filter((row) => rowMatchesBins(row, DOB_PROPERTY_DATASETS.dobNowCertificates, discoveredBins)).map((row) => mapCertificate("dobNowCertificates", row)),
  ];
  const sortNewest = (a, b) => {
    const left = a.date ? Date.parse(a.date) : 0;
    const right = b.date ? Date.parse(b.date) : 0;
    return (Number.isFinite(right) ? right : 0) - (Number.isFinite(left) ? left : 0);
  };
  const sources = Object.fromEntries(Object.entries(reads).map(([key, value]) => [key, value.status]));
  return {
    ...emptyResult,
    permits: permitRecords.sort(sortNewest),
    certificates: certificateRecords.sort(sortNewest),
    sources,
    limitations: [
      "DOB NOW: Build Approved Permits excludes Electrical, Elevator, and Limited Alteration Application permit datasets; this card is not a complete inventory of every permit type.",
      "DOB NOW and legacy BIS permit/certificate records are separate systems and may describe related work. Ownr preserves source records and does not merge them automatically.",
      "The current DOB NOW Certificates of Occupancy dataset is matched only by a verified building BIN. Its house/street/ZIP fields describe a filer or owner address and are not treated as the subject property address.",
      "A permit is evidence of a permit record, not proof that work was completed, passed inspection, or is free of defects. A Certificate of Occupancy record is an agency occupancy document, not a current safety certification.",
      "These sources do not provide a comprehensive standalone inspection history. DOB complaint rows may contain inspection dates where the agency published them; permit and certificate records are not inspection results.",
      "Each source initially returns up to 25 newest matching rows. Source counts are separate because records from DOB NOW and BIS may overlap; unavailable counts remain unknown.",
    ],
    truncated: Object.values(sources).some((source) => source.truncated),
  };
}
