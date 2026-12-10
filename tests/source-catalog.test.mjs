import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const catalogUrl = new URL("../data/sources/catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(catalogUrl, "utf8"));

test("source catalog has unique IDs and valid official HTTPS URLs", () => {
  const ids = catalog.map((source) => source.id);
  assert.equal(new Set(ids).size, ids.length, "source IDs must be unique");
  for (const source of catalog) {
    assert.ok(["nyc", "yonkers", "new_jersey"].includes(source.jurisdiction));
    assert.ok(source.officialUrl.startsWith("https://"), `${source.id} must use HTTPS`);
    assert.ok(source.name && source.coverage && source.integrationStatus);
    assert.ok(Array.isArray(source.limitations));
  }
});

test("all three launch jurisdictions have at least one applicable source", () => {
  for (const jurisdiction of ["nyc", "yonkers", "new_jersey"]) {
    assert.ok(catalog.some((source) => source.jurisdiction === jurisdiction || source.appliesTo?.includes(jurisdiction)), `${jurisdiction} missing`);
  }
});

test("statewide New York entity records are visible to both NYC and Yonkers", () => {
  const source = catalog.find((item) => item.id === "ny-dos-entity-search");
  assert.ok(source);
  assert.deepEqual(source.appliesTo, ["nyc", "yonkers"]);
});

test("every source uses a controlled integration status", () => {
  const allowed = new Set(["catalogued", "in_progress", "connected", "blocked"]);
  for (const source of catalog) {
    assert.ok(allowed.has(source.integrationStatus), `${source.id} has an invalid integration status`);
  }
});
