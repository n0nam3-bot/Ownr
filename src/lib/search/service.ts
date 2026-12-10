import type { JurisdictionId } from "@/lib/data-sources/catalog";
import { HpdSourceError, searchNycHpdAddress } from "@/lib/jurisdictions/nyc/hpd.mjs";

export type SearchRegion = "all" | JurisdictionId;

export async function runPropertySearch(query: string, region: SearchRegion) {
  if (region === "nyc" || region === "all") {
    const result = await searchNycHpdAddress(query);
    return {
      ...result,
      region,
      coverage: {
        searched: ["nyc"],
        notConnected: region === "all" ? ["yonkers", "new_jersey"] : [],
      },
      message: region === "all"
        ? "NYC HPD records were checked. Yonkers and New Jersey connectors are not active yet."
        : undefined,
    };
  }

  const regionName = region === "yonkers" ? "Yonkers" : "New Jersey";
  return {
    status: "not_connected" as const,
    region,
    message: `${regionName} property records are not connected to live Ownr search yet. Use the official source links while this jurisdiction's connector is being built.`,
    results: [],
    observedAt: new Date().toISOString(),
    coverage: { searched: [], notConnected: [region] },
    sourceLinks: region === "yonkers"
      ? {
          assessment: "https://www.yonkersny.gov/204/Assessment-Rolls-Information-Online-Prop",
          violations: "https://www.yonkersny.gov/225/Building-Violations-Registry",
          countyRecords: "https://wro.westchesterclerk.com/Login/Login.aspx",
        }
      : {
          parcels: "https://www.nj.gov/njgin/edata/parcels/",
          businessRecords: "https://www.njportal.com/DOR/businessrecords/Default.aspx",
        },
  };
}

export function getSearchErrorMessage(error: unknown) {
  if (error instanceof HpdSourceError) return error.message;
  return "Ownr could not complete this public-record search. Please try again later.";
}
