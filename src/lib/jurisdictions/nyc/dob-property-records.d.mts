export type NycDobPropertyRecord = {
  key: string;
  sourceKey: "dobNowPermits" | "dobBisPermits" | "dobLegacyCertificates" | "dobNowCertificates";
  sourceId: string;
  sourceTitle: string;
  kind: string;
  title: string;
  status: string | null;
  date: string | null;
  dateLabel: string;
  summary: string | null;
  description: string | null;
  details: Array<{ label: string; value: string }>;
  sourceUrl: string;
};
export type NycDobPropertySourceStatus = {
  id: string;
  title: string;
  status: "retrieved" | "unavailable" | "not_searched";
  recordCount: number;
  loadedCount: number;
  countKnown: boolean;
  truncated: boolean;
  error: string | null;
};
export type NycDobPropertyRecordsResult = {
  status: "success" | "invalid_query";
  observedAt: string;
  permits: NycDobPropertyRecord[];
  certificates: NycDobPropertyRecord[];
  sources: Record<string, NycDobPropertySourceStatus>;
  limitations: string[];
  sourceLinks: Record<string, string>;
  truncated?: boolean;
};
export const DOB_PROPERTY_DATASETS: Record<string, { id: string; title: string; kind: string; addressMode: string; fields: string; order: string; dateField: string; binField: string; houseField?: string; streetField?: string; boroughField?: string; sourceUrl: string }>;
export const DOB_PROPERTY_SOURCE_LINKS: Record<string, string>;
export function searchNycDobPropertyRecords(query: string, options?: { fetchImpl?: typeof fetch; buildingBins?: string[] }): Promise<NycDobPropertyRecordsResult>;
