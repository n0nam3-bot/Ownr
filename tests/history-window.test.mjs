import test from "node:test";
import assert from "node:assert/strict";
import { filterHistoryRecords, isExplicitlyResolvedStatus, parseHistoryDate } from "../src/lib/history-window.mjs";

const now = new Date("2026-12-10T12:00:00.000Z");

const records = [
  { id: "recent-closed", date: "2024-06-01", status: "Closed" },
  { id: "old-closed", date: "2018-04-15", status: "HPD marked this closed" },
  { id: "old-open", date: "2018-04-15", status: "HPD still lists this as open" },
  { id: "old-unknown", date: "2018-04-15", status: "Status not provided" },
  { id: "no-date", date: null, status: "Unknown" },
];

test("five-year default retains old open, unresolved, unknown, and undated records", () => {
  const filtered = filterHistoryRecords(records, "5", now);
  assert.deepEqual(filtered.map((record) => record.id), ["recent-closed", "old-open", "old-unknown", "no-date"]);
});

test("all available history returns every source row", () => {
  assert.equal(filterHistoryRecords(records, "all", now).length, records.length);
});

test("one, three, five, and seven year windows use explicit year cutoffs", () => {
  const rows = [1, 2, 4, 6, 8].map((years) => ({ id: String(years), date: `${2026 - years}-12-11`, status: "Closed" }));
  assert.deepEqual(filterHistoryRecords(rows, "1", now).map((row) => row.id), ["1"]);
  assert.deepEqual(filterHistoryRecords(rows, "3", now).map((row) => row.id), ["1", "2"]);
  assert.deepEqual(filterHistoryRecords(rows, "5", now).map((row) => row.id), ["1", "2", "4"]);
  assert.deepEqual(filterHistoryRecords(rows, "7", now).map((row) => row.id), ["1", "2", "4", "6"]);
});

test("only explicit closed/resolved statuses are eligible for historical exclusion", () => {
  assert.equal(isExplicitlyResolvedStatus("Closed by agency"), true);
  assert.equal(isExplicitlyResolvedStatus("Paid in full"), true);
  assert.equal(isExplicitlyResolvedStatus("Open"), false);
  assert.equal(isExplicitlyResolvedStatus("Partly lifted"), false);
  assert.equal(isExplicitlyResolvedStatus(""), false);
  assert.equal(isExplicitlyResolvedStatus("Status not provided"), false);
});

test("parses the date formats used in public source records", () => {
  assert.equal(parseHistoryDate("20251231")?.toISOString(), "2025-12-31T00:00:00.000Z");
  assert.equal(parseHistoryDate("12/31/2025")?.toISOString(), "2025-12-31T00:00:00.000Z");
  assert.equal(parseHistoryDate("2025-12-31")?.toISOString(), "2025-12-31T00:00:00.000Z");
  assert.equal(parseHistoryDate("not-a-date"), null);
});
