export const RECORD_PAGE_SIZE: number;
export const MAX_HISTORY_OFFSET: number;
export const NYC_HISTORY_DATASETS: Record<string, { source: string; dateField: string; idField: string }>;
export function createNycSocrataFetch(options?: {
  mode?: "initial" | "page" | "lookup";
  source?: string | null;
  offset?: number;
  pageSize?: number;
  buildingId?: string | number | null;
  fetchImpl?: typeof fetch;
}): {
  fetchImpl: typeof fetch;
  capturedRequests: Map<string, URL>;
  mode: string;
  source: string | null;
  offset: number;
};
export function readHpdSummaryTotals(context: ReturnType<typeof createNycSocrataFetch>, options?: { fetchImpl?: typeof fetch }): Promise<{
  violations: { known: boolean; recordCount: number | null; byBuilding: Map<string, Record<string, number>> };
  complaints: { known: boolean; recordCount: number | null; byBuilding: Map<string, { complaints: number; complaintProblems: number }> };
}>;
export function readDobSourceTotals(context: ReturnType<typeof createNycSocrataFetch>, options?: { fetchImpl?: typeof fetch }): Promise<Map<string, number>>;

export function getHpdPageSourceAvailability(sourceStatuses: Record<string, { status?: string }> | null | undefined, source: "hpd_violations" | "hpd_complaints"): { available: boolean; status: string; key: string };
export function getDobPageSourceAvailability(sourceStatuses: Record<string, { status?: string }> | null | undefined, source: "dob_complaints" | "dob_enforcement"): { entries: { key: string; status: string }[]; availableCount: number; unavailableKeys: string[]; unavailableCount: number; notSearchedKeys: string[]; allRequestedUnavailable: boolean };
