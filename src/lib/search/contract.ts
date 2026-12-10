import type { JurisdictionId } from "@/lib/data-sources/catalog";

export type PropertySearchRequest = {
  query: string;
  jurisdictions: JurisdictionId[];
};

export type SearchAvailability =
  | { status: "success" | "partial"; results: unknown[] }
  | { status: "not_connected" | "invalid_query"; message: string; jurisdictions: JurisdictionId[] };

export const CONNECTORS_NOT_READY_MESSAGE =
  "NYC HPD and supplemental DOB address lookups are implemented as live read-only connectors for renter-focused complaints and enforcement history. Yonkers address-to-parcel verification is connected to a public Westchester County GIS layer, but full City complaints/violations history remains portal-only. New Jersey condition-record search, owner-name/LLC research, and portfolio search are not yet connected. No sample property records are used.";
