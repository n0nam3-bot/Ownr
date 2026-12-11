export const HISTORY_WINDOWS: Array<{ value: string; label: string }>;
export function isExplicitlyResolvedStatus(status: unknown): boolean;
export function parseHistoryDate(value: string | number | null | undefined): Date | null;
export function filterHistoryRecords<T extends { date?: string | number | null; status?: string | null }>(records: T[], windowValue?: string, now?: Date): T[];
