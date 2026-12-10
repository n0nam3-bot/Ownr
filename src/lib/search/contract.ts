import type { JurisdictionId } from "@/lib/data-sources/catalog";

export type PropertySearchRequest = {
  query: string;
  jurisdictions: JurisdictionId[];
};

export type SearchAvailability =
  | { status: "available"; results: never[] }
  | {
      status: "not_connected";
      message: string;
      jurisdictions: JurisdictionId[];
    };

export const CONNECTORS_NOT_READY_MESSAGE =
  "Ownr's public-record connectors are not live yet. No property results have been generated. You can use the official source links in the coverage guide while integrations are being built.";
