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
