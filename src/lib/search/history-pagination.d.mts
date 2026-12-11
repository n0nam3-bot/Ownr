export type HistoryPageSource = "hpd_violations" | "hpd_complaints" | "dob_complaints" | "dob_enforcement";
export type HistoryPageRecord = {
  key: string;
  variant: "condition" | "dob";
  kind?: string;
  title: string;
  status?: string;
  date: string | null;
  dateLabel: string;
  summary?: string;
  description?: string;
  details?: { label: string; value: string }[];
  context?: string;
  officialText?: string;
  apartment?: string | null;
  severity?: "open" | "closed" | "hazard";
  tag?: string | null;
};
export function getPropertyHistoryPage(args: {
  query: string;
  source: HistoryPageSource;
  offset?: number;
  buildingId?: string | null;
}): Promise<{ ok: true; records: HistoryPageRecord[]; hasMore: boolean; sourceCapReached: boolean; nextOffset: number; pageSize: number; warning?: string } | { ok: false; status: number; message: string }>;
