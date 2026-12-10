import type { ParsedNycAddress } from "./address-normalize.mjs";

export type NycHpdContact = {
  id: string | null;
  registrationId: string | null;
  role: string;
  name: string;
  contactDescription: string | null;
  isOrganization: boolean;
};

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
  registration: { registrationId: string | null; lastProcessedDate: string | null; expirationDate: string | null; sourceUrl: string; totalRecordsForBuilding: number };
  registeredOwnerContacts: NycHpdContact[];
  otherRegistrationContacts: NycHpdContact[];
  violations: NycHpdViolation[];
  complaints: NycHpdComplaintProblem[];
  counts: { ownerContacts: number; otherContacts: number; openViolations: number; closedViolations: number; complaintProblems: number };
  sourceLinks: Record<string, string>;
};

export type NycHpdSourceStatus = { id: string; title: string; status: string; recordCount: number; error: string | null };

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
