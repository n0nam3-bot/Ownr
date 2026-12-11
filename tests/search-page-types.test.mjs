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


test("NYC permit and occupancy histories remain visible when no HPD building is matched", () => {
  assert.match(searchPage, /<DobPropertyHistory records=\{result\.dobPropertyRecords\} query=\{query\} \/>/);
  assert.match(searchPage, /construction-permit records, and Certificates of Occupancy are searched separately/);
  assert.match(searchPage, /Permits and occupancy documents are not inspection results or proof of current safety/);
});

test("DOB source counts use the established responsive detail-list styling", () => {
  assert.match(searchPage, /<dl className="dob-record-details">[\s\S]*?<dt>\{source\.title\}<\/dt>/);
  assert.doesNotMatch(searchPage, /dob-property-source-counts/);
});

test("DOB property-record BIN seeds come only from HPD-matched buildings, not enforcement respondents", async () => {
  const { readFile } = await import("node:fs/promises");
  const service = await readFile(new URL("../src/lib/search/service.ts", import.meta.url), "utf8");
  assert.match(service, /buildingBins: verifiedBuildingBins/);
  assert.doesNotMatch(service, /binsFromDob/);
  assert.match(service, /respondent-address records, must never establish property identity/);
});

test("DOB property-record lookup is not gated on a non-empty HPD result list", async () => {
  const { readFile } = await import("node:fs/promises");
  const service = await readFile(new URL("../src/lib/search/service.ts", import.meta.url), "utf8");
  assert.match(service, /const dobPropertyRecords = result\.status === "success"\s*\? await searchNycDobPropertyRecords/);
  assert.doesNotMatch(service, /result\.results\.length\s*>\s*0[^;]*searchNycDobPropertyRecords/);
});
