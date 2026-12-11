/**
 * Conservative historical windowing for property records.
 * Old records remain visible when their agency status is not explicitly resolved.
 */
export const HISTORY_WINDOWS = [
  { value: "1", label: "Last 12 months" },
  { value: "3", label: "Last 3 years" },
  { value: "5", label: "Last 5 years" },
  { value: "7", label: "Last 7 years" },
  { value: "all", label: "All available history" },
];

const RESOLVED_STATUS = /\b(?:closed|resolved|dismissed|paid|voided|void|complied|compliance achieved|satisfied|withdrawn|fully lifted|no violation warranted|unsubstantiated)\b/i;
const OPEN_STATUS = /\b(?:open|active|outstanding|pending|not resolved|unresolved|partly lifted|partially lifted|unknown|not provided)\b/i;

export function isExplicitlyResolvedStatus(status) {
  const value = typeof status === "string" ? status.trim() : "";
  if (!value) return false;
  if (OPEN_STATUS.test(value)) return false;
  return RESOLVED_STATUS.test(value);
}

export function parseHistoryDate(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const raw = String(value).trim();
  if (!raw) return null;
  if (/^\d{8}$/.test(raw)) {
    const date = new Date(`${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (/^\d{13}$/.test(raw)) {
    const date = new Date(Number(raw));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const us = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (us) {
    const date = new Date(Date.UTC(Number(us[3]), Number(us[1]) - 1, Number(us[2])));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function subtractYears(date, years) {
  const start = new Date(date.getTime());
  start.setUTCFullYear(start.getUTCFullYear() - years);
  return start;
}

/**
 * Keeps undated and not-explicitly-resolved older records visible. Only records
 * with an explicit resolved/closed agency status are omitted by a recent window.
 * The caller can always select "all" to include every returned row.
 */
export function filterHistoryRecords(records, windowValue = "5", now = new Date()) {
  const rows = Array.isArray(records) ? records : [];
  if (windowValue === "all") return rows;
  const years = Number(windowValue);
  if (![1, 3, 5, 7].includes(years)) return rows;
  const cutoff = subtractYears(now, years);
  return rows.filter((record) => {
    const date = parseHistoryDate(record?.date);
    if (!date) return true;
    if (date >= cutoff) return true;
    return !isExplicitlyResolvedStatus(record?.status);
  });
}
