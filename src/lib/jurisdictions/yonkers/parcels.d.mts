export const YONKERS_PARCEL_SOURCE: {
  id: string;
  title: string;
  layerUrl: string;
  queryUrl: string;
};
export const YONKERS_SOURCE_LINKS: Record<string, string>;
export function parseYonkersAddress(query: unknown): null | {
  houseNumber: string;
  street: string;
  streetVariants: string[];
  displayLine: string;
};
export function describeYonkersPropertyClass(value: unknown): string | null;
export function buildYonkersParcelWhere(parsed: {
  houseNumber: string;
  streetVariants: string[];
}): string;
export function searchYonkersParcelAddress(query: string, options?: {
  fetchImpl?: typeof fetch;
}): Promise<{
  status: "partial" | "not_found" | "invalid_query" | "source_unavailable";
  region?: "yonkers";
  query?: string;
  message?: string;
  observedAt: string;
  results: Array<{
    id: string;
    parcelId: string;
    printKey: string | null;
    swis: string | null;
    address: string;
    apartment: string | null;
    city: string;
    state: string;
    zip: string | null;
    propertyClass: string | null;
    propertyClassLabel: string | null;
    municipality: string;
    sourceObjectId: string | null;
  }>;
  sources: Record<string, {
    id: string;
    title: string;
    status: string;
    recordCount: number;
    truncated: boolean;
    error: string | null;
  }>;
  limitations?: string[];
  sourceLinks: Record<string, string>;
  truncated?: boolean;
  conditionHistory?: {
    status: "official_portal_only";
    complaintHistoryAvailableInline: false;
    violationHistoryAvailableInline: false;
  };
}>;
