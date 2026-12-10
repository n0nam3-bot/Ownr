import test from "node:test";
import assert from "node:assert/strict";
import { formatPublicDate, formatPublicDateTime, parsePublicDate, publicDateTimestamp } from "../src/lib/date-format.mjs";

test("formats compact DOB YYYYMMDD dates as MM/DD/YYYY", () => {
  assert.equal(formatPublicDate("19940609"), "06/09/1994");
  assert.equal(formatPublicDate("20090101"), "01/01/2009");
});

test("formats ISO, timestamp, and US date inputs consistently", () => {
  assert.equal(formatPublicDate("2018-02-25"), "02/25/2018");
  assert.equal(formatPublicDate("2018-02-25T00:00:00.000"), "02/25/2018");
  assert.equal(formatPublicDate("03/03/2018"), "03/03/2018");
  assert.equal(formatPublicDate("03-03-2018"), "03/03/2018");
  assert.equal(formatPublicDate("Mar 3, 2018"), "03/03/2018");
  assert.equal(formatPublicDate("March 03, 2018"), "03/03/2018");
  assert.equal(formatPublicDate("03-Mar-2018"), "03/03/2018");
});

test("does not roll date-only values across time zones and rejects impossible dates", () => {
  assert.equal(formatPublicDate("2026-12-10T00:00:00.000-05:00"), "12/10/2026");
  assert.equal(formatPublicDate("2026-02-30", "Date unavailable"), "Date unavailable");
  assert.equal(parsePublicDate("not-a-date"), null);
});

test("newest-first timestamps sort compact dates correctly", () => {
  const ordered = ["19940609", "20090101", "Mar 3, 2018", "2018-02-25", "2026-12-10"]
    .sort((a, b) => publicDateTimestamp(b) - publicDateTimestamp(a));
  assert.deepEqual(ordered, ["2026-12-10", "Mar 3, 2018", "2018-02-25", "20090101", "19940609"]);
});

test("formats retrieval dates in the same numeric date convention", () => {
  assert.equal(formatPublicDateTime("2026-12-10T13:47:00.000Z"), "12/10/2026 1:47 PM");
});
