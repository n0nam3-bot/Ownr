import type { JurisdictionId } from "@/lib/data-sources/catalog";

export const jurisdictionPolicies: Record<JurisdictionId, {
  stateCode: "NY" | "NJ";
  ownershipCaveats: string[];
  geographicCaveats: string[];
}> = {
  nyc: {
    stateCode: "NY",
    ownershipCaveats: [
      "HPD registration contacts and managing agents are not automatically property owners or beneficial owners.",
      "ACRIS grantors and grantees are transaction parties; verify subsequent records before describing current ownership.",
    ],
    geographicCaveats: [
      "ACRIS covers Manhattan, Queens, the Bronx, and Brooklyn; Staten Island property records are maintained through the Richmond County Clerk.",
    ],
  },
  yonkers: {
    stateCode: "NY",
    ownershipCaveats: [
      "Assessment rolls and property viewer fields are assessment records, not a substitute for recorded deed/title research.",
    ],
    geographicCaveats: [
      "The Building Violations Registry is usually updated weekly; inspection data may take up to 21 business days to appear.",
      "Westchester County parcel boundaries and attributes are for general reference, may contain discrepancies, and are not a survey or definitive municipal tax map.",
      "Yonkers accepts housing complaints through its official intake form, but the intake form is not a public searchable complaint-history dataset.",
    ],
  },
  new_jersey: {
    stateCode: "NJ",
    ownershipCaveats: [
      "NJGIN states owner names are redacted from hosted statewide parcel and tax-list datasets and map services under Daniel's Law.",
      "Do not bypass redactions or reconstruct protected fields from redacted statewide downloads.",
      "County and municipal assessor records may be needed to research available ownership information lawfully.",
    ],
    geographicCaveats: [
      "County parcel datasets may not be edge-matched at county boundaries; validate spatial joins and parcel geometry.",
    ],
  },
};
