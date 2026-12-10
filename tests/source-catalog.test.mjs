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


test("Yonkers parcel data is distinguished from its building-condition sources", () => {
  const parcel = catalog.find((item) => item.id === "westchester-yonkers-parcels");
  const registry = catalog.find((item) => item.id === "yonkers-building-violations");
  const intake = catalog.find((item) => item.id === "yonkers-housing-complaint-intake");
  const classCodes = catalog.find((item) => item.id === "ny-property-class-codes");
  assert.ok(parcel);
  assert.equal(parcel.integrationStatus, "in_progress");
  assert.match(parcel.officialUrl, /MapServer\/483$/);
  assert.ok(parcel.limitations.some((item) => /does not provide housing complaints/i.test(item)));
  assert.ok(registry);
  assert.equal(registry.integrationStatus, "catalogued");
  assert.ok(registry.limitations.some((item) => /documented public address-query API/i.test(item)));
  assert.ok(intake);
  assert.match(intake.coverage, /submit housing complaints/i);
  assert.ok(intake.limitations.some((item) => /not a searchable history/i.test(item)));
  assert.ok(classCodes);
  assert.equal(classCodes.integrationStatus, "catalogued");
  assert.match(classCodes.officialUrl, /tax\.ny\.gov/);
});
