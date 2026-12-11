export const NYC_PLUTO_SOURCE: {
  id: string;
  title: string;
  datasetId: string;
  apiUrl: string;
  officialUrl: string;
};

export const NYC_PLUTO_LIMITATIONS: string[];

export type NycPlutoProperty = {
  id: string;
  boroughCode: string;
  borough: string;
  block: string | null;
  lot: string | null;
  bbl: string | null;
  address: string | null;
  buildingClass: string | null;
  landUse: string | null;
  landUseLabel: string;
  taxClass: string | null;
  residentialUnits: number | null;
  totalUnits: number | null;
  yearBuilt: number | null;
  buildingCount: number | null;
  floors: number | null;
  zip: string | null;
  sourceUrl: string;
};

export type NycPlutoSearchResult = {
  status: "success" | "invalid_query" | "locality_required" | "source_unavailable";
  query: string;
  observedAt: string;
  results: NycPlutoProperty[];
  source: {
    id: string;
    title: string;
    status: string;
    recordCount: number;
    countKnown: boolean;
    truncated: boolean;
    error: string | null;
  };
  limitations: string[];
  sourceUrl: string;
  message?: string;
};

export function buildNycPlutoWhere(parsed: {
  houseNumber: string;
  streetVariants: string[];
  borough: string | null;
  zip: string | null;
}): string;

export function searchNycPlutoAddress(
  query: string,
  options?: { fetchImpl?: typeof fetch },
): Promise<NycPlutoSearchResult>;
