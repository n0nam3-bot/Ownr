import type { JurisdictionId } from "@/lib/data-sources/catalog";
import { HpdSourceError, searchNycHpdAddress } from "@/lib/jurisdictions/nyc/hpd.mjs";
import { searchNycDobAddress } from "@/lib/jurisdictions/nyc/dob.mjs";
import { searchNycDobPropertyRecords } from "@/lib/jurisdictions/nyc/dob-property-records.mjs";
import { searchNycPlutoAddress } from "@/lib/jurisdictions/nyc/pluto.mjs";
import { searchYonkersParcelAddress } from "@/lib/jurisdictions/yonkers/parcels.mjs";
import { stripSubaddressDetails } from "@/lib/geocoding/subaddress-normalize.mjs";
import { createNycSocrataFetch, readDobSourceTotals, readHpdSummaryTotals, RECORD_PAGE_SIZE } from "@/lib/search/socrata-paging.mjs";

export type SearchRegion = "all" | JurisdictionId;

type MutableSourceStatus = {
  id: string;
  title: string;
  status: string;
  recordCount: number;
  loadedCount?: number;
  countKnown?: boolean;
  truncated?: boolean;
  error: string | null;
};

function applyHpdTotals(result: Awaited<ReturnType<typeof searchNycHpdAddress>>, totals: Awaited<ReturnType<typeof readHpdSummaryTotals>>) {
  if (result.status !== "success") return;
  const violations = result.sources?.violations as MutableSourceStatus | undefined;
  const complaints = result.sources?.complaints as MutableSourceStatus | undefined;
  if (!violations || !complaints) return;
  const loadedViolations = result.results.reduce((sum, property) => sum + property.violations.length, 0);
  const loadedComplaints = result.results.reduce((sum, property) => sum + property.complaints.length, 0);

  violations.loadedCount = loadedViolations;
  violations.countKnown = totals.violations.known;
  if (totals.violations.known && totals.violations.recordCount !== null) {
    violations.recordCount = totals.violations.recordCount;
    violations.truncated = totals.violations.recordCount > loadedViolations;
  } else {
    violations.recordCount = loadedViolations;
    violations.truncated = loadedViolations >= RECORD_PAGE_SIZE;
  }

  complaints.loadedCount = loadedComplaints;
  complaints.countKnown = totals.complaints.known;
  if (totals.complaints.known && totals.complaints.recordCount !== null) {
    complaints.recordCount = totals.complaints.recordCount;
    complaints.truncated = totals.complaints.recordCount > loadedComplaints;
  } else {
    complaints.recordCount = loadedComplaints;
    complaints.truncated = loadedComplaints >= RECORD_PAGE_SIZE;
  }

  for (const property of result.results) {
    const violationSummary = totals.violations.byBuilding.get(String(property.buildingId));
    const complaintSummary = totals.complaints.byBuilding.get(String(property.buildingId));
    if (violationSummary) property.counts = { ...property.counts, ...violationSummary };
    else if (totals.violations.known) {
      property.counts = { ...property.counts, openViolations: 0, closedViolations: 0, openClassBViolations: 0, openClassCViolations: 0, openRentImpairingViolations: 0, informationOrders: 0 };
    }
    if (complaintSummary) property.counts = { ...property.counts, ...complaintSummary };
    else if (totals.complaints.known) property.counts = { ...property.counts, complaints: 0, complaintProblems: 0 };
  }

  result.truncated = result.truncated || Boolean(violations.truncated) || Boolean(complaints.truncated);
  result.limitations = [
    ...(result.limitations ?? []).filter((item) => !item.includes("5,000 returned records")),
    `The first ${RECORD_PAGE_SIZE} newest HPD violation rows and ${RECORD_PAGE_SIZE} newest complaint-problem rows are loaded initially. Additional source rows are requested in 25-row pages when selected. All-time summary counts are queried separately; an unavailable aggregate is shown as unknown rather than estimated from the visible page.`,
  ];
}

function applyDobTotals(dob: Awaited<ReturnType<typeof searchNycDobAddress>>, totals: Map<string, number>) {
  if (dob.status !== "success") return;
  const definitions = [
    { dataset: "eabe-havv", key: "dobComplaints", loaded: dob.complaints.length },
    { dataset: "3h2n-5cm9", key: "dobLegacyViolations", loaded: dob.legacyViolations.length },
    { dataset: "855j-jady", key: "dobSafetyViolations", loaded: dob.safetyViolations.length },
    { dataset: "6bgk-3dad", key: "dobEcbViolations", loaded: dob.ecbViolations.length },
  ];
  for (const definition of definitions) {
    const status = dob.sources[definition.key] as MutableSourceStatus | undefined;
    if (!status) continue;
    status.loadedCount = definition.loaded;
    if (totals.has(definition.dataset)) {
      const total = totals.get(definition.dataset) ?? 0;
      status.recordCount = total;
      status.countKnown = true;
      status.truncated = total > definition.loaded;
    } else {
      status.recordCount = definition.loaded;
      status.countKnown = false;
      status.truncated = definition.loaded >= RECORD_PAGE_SIZE;
    }
  }
  dob.truncated = Object.values(dob.sources).some((item) => item.truncated);
  dob.limitations = [
    ...(dob.limitations ?? []).filter((item) => !item.includes("750 rows")),
    `Each DOB dataset initially returns its 25 newest matching rows. More history is loaded from the original source in 25-row requests. Source totals are counted separately; if a count request fails, the total remains unknown. Similar records can appear in more than one enforcement dataset.`,
  ];
}

export async function runPropertySearch(query: string, region: SearchRegion) {
  const buildingQuery = stripSubaddressDetails(query);

  if (region === "yonkers") {
    return searchYonkersParcelAddress(buildingQuery);
  }
  if (region === "nyc" || region === "all") {
    const hpdPaging = createNycSocrataFetch({ mode: "initial" });
    const explicitNycContext = region === "nyc" || /\b(?:new york|ny|manhattan|bronx|brooklyn|queens|staten island)\b/i.test(buildingQuery);
    const [result, propertyContext] = await Promise.all([
      searchNycHpdAddress(buildingQuery, { fetchImpl: hpdPaging.fetchImpl }),
      explicitNycContext ? searchNycPlutoAddress(buildingQuery) : Promise.resolve(null),
    ]);
    if (result.status === "success") {
      const hpdTotals = await readHpdSummaryTotals(hpdPaging);
      applyHpdTotals(result, hpdTotals);
    }

    const dobPaging = createNycSocrataFetch({ mode: "initial" });
    const verifiedBuildingBins = result.status === "success"
      ? result.results.map((property) => property.bin).filter((value): value is string => Boolean(value))
      : [];
    const dob = result.status === "success"
      ? await searchNycDobAddress(buildingQuery, {
          buildingBins: verifiedBuildingBins,
          fetchImpl: dobPaging.fetchImpl,
        })
      : null;
    if (dob?.status === "success") {
      const dobTotals = await readDobSourceTotals(dobPaging);
      applyDobTotals(dob, dobTotals);
    }
    const dobPropertyRecords = result.status === "success"
      ? await searchNycDobPropertyRecords(buildingQuery, {
          // Only the matched HPD building index is accepted as an external BIN seed.
          // The permit/C/O connector can discover additional BINs from its own exact
          // borough + house-number + street address matches. DOB enforcement rows,
          // especially respondent-address records, must never establish property identity.
          buildingBins: verifiedBuildingBins,
          fetchImpl: dobPaging.fetchImpl,
        })
      : null;

    const coverage = {
      searched: ["nyc"],
      notConnected: region === "all" ? ["new_jersey"] : [],
    };
    const message = region === "all"
      ? "NYC HPD and Department of Buildings records were checked, including address-matched complaints/enforcement and available permit/Certificate of Occupancy history. New Jersey building-condition records are not connected in this shared search. Yonkers has a separate county parcel lookup and City portal links."
      : undefined;

    // HPD has a discriminated success/invalid-query result. Keep the invalid
    // query shape intact instead of reading success-only source metadata from it.
    if (result.status !== "success") {
      return { ...result, dob: null, dobPropertyRecords: null, propertyContext, sources: propertyContext ? { nycPluto: propertyContext.source } : {}, limitations: propertyContext?.limitations ?? [], region, coverage, message };
    }

    return {
      ...result,
      dob,
      propertyContext,
      sources: {
        ...result.sources,
        ...(dob?.sources ?? {}),
        ...(dobPropertyRecords?.sources ?? {}),
        ...(propertyContext ? { nycPluto: propertyContext.source } : {}),
      },
      dobPropertyRecords,
      limitations: [...(result.limitations ?? []), ...(dob?.limitations ?? []), ...(dobPropertyRecords?.limitations ?? []), ...(propertyContext?.limitations ?? [])],
      region,
      coverage,
      message,
    };
  }

  const regionName = "New Jersey";
  const sourceLinks: Record<string, string> = {
    parcels: "https://www.nj.gov/njgin/edata/parcels/",
    businessRecords: "https://www.njportal.com/DOR/businessrecords/Default.aspx",
  };
  return {
    status: "not_connected" as const,
    region,
    message: `${regionName} property records are available through the dedicated New Jersey search route. Complaints and confirmed code violations are not connected statewide yet.`,
    results: [],
    observedAt: new Date().toISOString(),
    coverage: { searched: [], notConnected: [region] },
    sourceLinks,
  };
}

export function getSearchErrorMessage(error: unknown) {
  if (error instanceof HpdSourceError) return error.message;
  return "Ownr could not complete this public-record search. Please try again later.";
}
