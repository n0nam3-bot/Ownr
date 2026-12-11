import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const searchPage = await readFile(new URL("../src/app/search/page.tsx", import.meta.url), "utf8");

test("Yonkers connector result type is not collapsed to never", () => {
  assert.match(searchPage, /type YonkersParcelResult = Awaited<ReturnType<typeof searchYonkersParcelAddress>>;/);
  assert.doesNotMatch(searchPage, /type YonkersParcelResult = Extract</);
});

test("mixed jurisdiction rows are kept for the shared search heading", () => {
  assert.match(searchPage, /const resultProperties = result\?\.results \?\? \[\];/);
  assert.match(searchPage, /resultProperties\.length === 1/);
});

test("NYC property renderer receives only HPD rows", () => {
  assert.match(searchPage, /const properties: NycHpdProperty\[\] = resultProperties\.filter\(/);
  assert.match(searchPage, /\(property\): property is NycHpdProperty => "buildingId" in property/);
  assert.match(searchPage, /<PropertyResult key=\{property\.id\} property=\{property\}/);
});

test("large HPD and DOB histories render through the paged client component", () => {
  assert.match(searchPage, /<HistoryPager records=\{violationHistory\}/);
  assert.match(searchPage, /<HistoryPager records=\{complaintHistory\}/);
  assert.match(searchPage, /<HistoryPager records=\{records\.map\(\(record\) => \(\{ \.\.\.record, variant: "dob" as const \}\)\)\}/);
  assert.doesNotMatch(searchPage, /<details className="remaining-records">/);
});

test("NJ manual query page is explicitly bounded and uses permit pagination", async () => {
  const { readFile } = await import("node:fs/promises");
  const njPage = await readFile(new URL("../src/app/new-jersey-search/page.tsx", import.meta.url), "utf8");
  const njPager = await readFile(new URL("../src/app/new-jersey-search/permit-pager.tsx", import.meta.url), "utf8");
  assert.match(njPage, /export const maxDuration = 30;/);
  assert.match(njPage, /<NewJerseyPermitPager permits=\{result\.permits\} \/>/);
  assert.match(njPager, /const PAGE_SIZE = 25;/);
});


test("NYC property-use context is rendered separately from HPD and DOB condition history", () => {
  assert.match(searchPage, /<NycPropertyContext result=\{result\.propertyContext\} \/>/);
  assert.match(searchPage, /NYC Department of City Planning · PLUTO/);
  assert.match(searchPage, /This does not mean the property has no history/);
});

test("Yonkers property classes use the expanded NYS assessment helper", () => {
  assert.match(searchPage, /describeNysPropertyClass\(parcel\.propertyClass\)/);
  assert.match(searchPage, /PROPERTYCLASS|Property assessment category/);
});
