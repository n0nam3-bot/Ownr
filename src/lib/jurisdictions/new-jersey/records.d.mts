export const NJ_PARCEL_SOURCE: {
  id: string;
  title: string;
  layerUrl: string;
  queryUrl: string;
  officialUrl: string;
};
export const NJ_DCA_PERMIT_SOURCE: {
  id: string;
  title: string;
  apiUrl: string;
  officialUrl: string;
};
export const NJ_BHI_SOURCE_LINKS: Record<string, string>;
export const NJ_SOURCE_LINKS: Record<string, string>;
export type NjParcelRecord = {
  id: string;
  parcelId: string;
  pamsPin: string | null;
  gisPin: string | null;
  municipalityCode: string;
  block: string;
  lot: string;
  qualifier: string | null;
  address: string;
  county: string | null;
  municipality: string;
  propertyClass: string | null;
  yearBuilt: string | null;
  residentialDwellings: string | null;
  commercialDwellings: string | null;
  parcelUpdatedAt: string | number | null;
  sourceObjectId: string | null;
};
export type NjConstructionPermit = {
  id: string;
  dcaMunicipalityCode: string;
  recordId: string;
  municipalityCode: string | null;
  municipality: string | null;
  county: string | null;
  block: string | null;
  lot: string | null;
  permitNumber: string | null;
  sourceStatus: string | null;
  statusDescription: string | null;
  permitDate: string | null;
  certificateDate: string | null;
  permitType: string | null;
  permitTypeDescription: string | null;
  sourceUrl: string;
};
export type NjSearchSourceStatus = {
  id: string;
  title: string;
  status: "retrieved" | "unavailable" | "not_searched";
  recordCount: number;
  error: string | null;
  truncated: boolean;
};
export type NjPropertySearchResult = {
  status: "partial" | "not_found" | "invalid_query" | "source_unavailable";
  region: "new_jersey";
  query: string;
  message?: string;
  observedAt: string;
  properties: NjParcelRecord[];
  permits: NjConstructionPermit[];
  sources: Record<string, NjSearchSourceStatus>;
  sourceLinks: Record<string, string>;
  limitations: string[];
  truncated?: boolean;
  conditionHistory?: {
    complaintsAvailableInline: false;
    confirmedViolationsAvailableInline: false;
    inspectionsAvailableInline: false;
    permitHistoryAvailableInline: true;
  };
};
export function parseNewJerseyAddress(query: unknown): null | {
  houseNumber: string;
  street: string;
  streetVariants: string[];
  municipality: string;
  zip: string | null;
  displayAddress: string;
};
export function buildNewJerseyParcelWhere(parsed: {
  houseNumber: string;
  streetVariants: string[];
  municipality: string;
}): string;
export function buildNewJerseyPermitWhere(parcels: Array<Pick<NjParcelRecord, "municipalityCode" | "block" | "lot" | "parcelId">>): string | null;
export function searchNewJerseyPropertyAddress(query: string, options?: {
  fetchImpl?: typeof fetch;
}): Promise<NjPropertySearchResult>;
