import type { ParsedNycAddress } from "./address-normalize.mjs";

export type NycHpdViolation = {
  id: string | null;
  classCode: string | null;
  classLabel: string;
  description: string;
  status: string;
  currentStatus: string | null;
  inspectionDate: string | null;
  approvedDate: string | null;
  statusDate: string | null;
  rentImpairing: boolean | null;
  apartment: string | null;
  sourceUrl: string;
};

export type NycHpdComplaintProblem = {
  problemId: string | null;
  complaintId: string | null;
  receivedDate: string | null;
  majorCategory: string | null;
  minorCategory: string | null;
  problemStatus: string | null;
  statusDescription: string | null;
  apartment: string | null;
  sourceUrl: string;
};

export type NycHpdProperty = {
  id: string;
  buildingId: string;
  address: string;
  borough: string;
  zip: string | null;
  bbl: string | null;
  block: string | null;
  lot: string | null;
  bin: string | null;
  communityBoard: string | null;
  buildingProfile: { sourceUrl: string; managementProgram: string | null; dobBuildingClass: string | null; legalClassAUnits: string | null; legalClassBUnits: string | null; legalStories: string | null; lifecycle: string | null; recordStatus: string | null };
  violations: NycHpdViolation[];
  complaints: NycHpdComplaintProblem[];
  counts: { openViolations: number; closedViolations: number; openClassBViolations: number; openClassCViolations: number; openRentImpairingViolations: number; informationOrders: number; complaints: number; complaintProblems: number };
  sourceLinks: Record<string, string>;
};

export type NycHpdSourceStatus = { id: string; title: string; status: string; recordCount: number; truncated?: boolean; error: string | null };

export type NycHpdSearchResult = {
  status: "success" | "invalid_query";
  jurisdiction?: "nyc";
  message?: string;
  parsedAddress: ParsedNycAddress | null;
  observedAt: string;
  results: NycHpdProperty[];
  matchedBuildings?: number;
  truncated?: boolean;
  sources?: Record<string, NycHpdSourceStatus>;
  limitations?: string[];
  sourceLinks: Record<string, string>;
};

export const HPD_DATASETS: Record<string, { id: string; title: string }>;
export class HpdSourceError extends Error {
  status: number;
  constructor(message: string, status?: number);
}
export function searchNycHpdAddress(
  query: string,
  options?: { fetchImpl?: typeof fetch },
): Promise<NycHpdSearchResult>;
