import type { JurisdictionId } from "@/lib/data-sources/catalog";

export type Jurisdiction = {
  id: JurisdictionId;
  name: string;
  shortName: string;
  region: string;
  coverageNote: string;
};

export const jurisdictions: Jurisdiction[] = [
  {
    id: "nyc",
    name: "New York City",
    shortName: "NYC",
    region: "Bronx · Brooklyn · Manhattan · Queens · Staten Island",
    coverageNote:
      "Live on-demand renter search uses HPD’s Buildings Subject to HPD Jurisdiction index, HPD violations and complaints, plus supplemental DOB complaints, BIS civil penalties, DOB NOW safety violations and OATH/ECB summonses. HPD also has a direct address fallback when the monthly building index misses. This is not every NYC building; DOB record families have distinct meanings and may overlap. Bulk ingestion, owner/LLC search, ACRIS and persistent portfolios are deferred.",
  },
  {
    id: "yonkers",
    name: "Yonkers",
    shortName: "Yonkers",
    region: "Westchester County, New York",
    coverageNote:
      "Assessment rolls, the property viewer, building violations, and county land-record sources are catalogued; structured ingestion is not yet active.",
  },
  {
    id: "new_jersey",
    name: "New Jersey",
    shortName: "NJ",
    region: "Statewide · County and municipal records",
    coverageNote:
      "Statewide parcel geometry and MOD-IV sources are catalogued. Owner-name availability is restricted in hosted statewide parcel data under Daniel's Law.",
  },
];
