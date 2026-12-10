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
      "HPD registrations, contacts, building conditions, and land records are catalogued; structured ingestion is not yet active.",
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
