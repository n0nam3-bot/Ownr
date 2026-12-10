import type { JurisdictionId } from "@/lib/data-sources/catalog";

export type PropertySearchRequest = {
  query: string;
  jurisdictions: JurisdictionId[];
};

export type SearchAvailability =
  | { status: "success" | "partial"; results: unknown[] }
  | { status: "not_connected" | "invalid_query"; message: string; jurisdictions: JurisdictionId[] };

export const CONNECTORS_NOT_READY_MESSAGE =
  "NYC HPD address search is implemented as a live read-only connector. Owner-name, LLC, parcel-only, Yonkers, and New Jersey searches are still being developed. No sample property records are used.";
