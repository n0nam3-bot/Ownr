import type { JurisdictionId } from "@/lib/data-sources/catalog";
import { HpdSourceError, searchNycHpdAddress } from "@/lib/jurisdictions/nyc/hpd.mjs";
import { searchNycDobAddress } from "@/lib/jurisdictions/nyc/dob.mjs";
import { searchYonkersParcelAddress } from "@/lib/jurisdictions/yonkers/parcels.mjs";

export type SearchRegion = "all" | JurisdictionId;

export async function runPropertySearch(query: string, region: SearchRegion) {
  if (region === "yonkers") {
    return searchYonkersParcelAddress(query);
  }

  if (region === "nyc" || region === "all") {
    const result = await searchNycHpdAddress(query);
    const dob = result.status === "success"
      ? await searchNycDobAddress(query, { buildingBins: result.results.map((property) => property.bin).filter((value): value is string => Boolean(value)) })
      : null;
    return {
      ...result,
      dob,
      sources: { ...(result.sources ?? {}), ...(dob?.sources ?? {}) },
      limitations: [...(result.limitations ?? []), ...(dob?.limitations ?? [])],
      region,
      coverage: {
        searched: ["nyc"],
        notConnected: region === "all" ? ["new_jersey"] : [],
      },
      message: region === "all"
        ? "NYC HPD and Department of Buildings records were checked. New Jersey building-condition records are not connected yet. Yonkers has a separate county parcel lookup and City portal links."
        : undefined,
    };
  }

  const regionName = "New Jersey";
  // Keep this as a string map: the conditional object literal otherwise infers
  // optional keys with `undefined`, which is not assignable to Record<string, string>.
  const sourceLinks: Record<string, string> = {
    parcels: "https://www.nj.gov/njgin/edata/parcels/",
    businessRecords: "https://www.njportal.com/DOR/businessrecords/Default.aspx",
  };

  return {
    status: "not_connected" as const,
    region,
    message: `${regionName} property records are not connected to live Ownr search yet. Use the official source links while this jurisdiction's connector is being built.`,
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
