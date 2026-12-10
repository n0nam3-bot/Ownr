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
      "Live on-demand renter search uses HPD’s Buildings Subject to HPD Jurisdiction index, HPD violations and complaints, plus supplemental DOB complaints, BIS civil penalties, DOB NOW safety violations and OATH/ECB summonses. HPD also has a direct address fallback when the monthly building index misses. This is not every NYC building; DOB record families have distinct meanings and may overlap. Bulk ingestion, owner/LLC search, ACRIS and persistent portfolios are deferred. Address autocomplete is also available across NYC, Yonkers and New Jersey through OpenStreetMap/Photon.",
  },
  {
    id: "yonkers",
    name: "Yonkers",
    shortName: "Yonkers",
    region: "Westchester County, New York",
    coverageNote:
      "A live read-only address lookup against Westchester County's Yonkers parcel layer can verify the property and return its parcel identifier. Full complaint and violation histories remain in the City's CitySquared/Housing & Buildings systems; Ownr links to those official portals because a documented public address-query API has not been verified. The City says its violations registry is usually updated weekly and inspection data may take up to 21 business days.",
  },
  {
    id: "new_jersey",
    name: "New Jersey",
    shortName: "NJ",
    region: "Statewide · County and municipal records",
    coverageNote:
      "Address autocomplete is available statewide. Parcel geometry and MOD-IV sources are catalogued, but live building-condition search is not yet connected. Owner-name availability is restricted in hosted statewide parcel data under Daniel's Law.",
  },
];
