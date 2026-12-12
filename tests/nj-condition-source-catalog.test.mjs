import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sources = JSON.parse(await readFile(new URL("../data/sources/new-jersey.json", import.meta.url), "utf8"));
const byId = new Map(sources.map((source) => [source.id, source]));

test("NJ DCA manual sources and municipal OPRA files are catalogued, not marked as automated", () => {
  for (const id of ["nj-dca-bhi", "nj-dca-fire-safety", "nj-dca-elevator-safety", "nj-municipal-property-condition-files"]) {
    assert.equal(byId.get(id)?.integrationStatus, "catalogued", `${id} must remain manual/catalogued`);
  }
  assert.equal(byId.get("nj-dca-construction-permits")?.integrationStatus, "in_progress");
});

test("NJ condition source catalog states the important scope boundaries", () => {
  assert.match(byId.get("nj-dca-bhi").coverage, /three or more dwelling units/i);
  assert.match(byId.get("nj-dca-fire-safety").limitations.join(" "), /local fire official/i);
  assert.match(byId.get("nj-dca-elevator-safety").limitations.join(" "), /third-party agency/i);
  assert.match(byId.get("nj-municipal-property-condition-files").coverage, /block and lot/i);
  assert.match(byId.get("nj-municipal-property-condition-files").limitations.join(" "), /no single statewide municipal endpoint/i);
});

test("manual DCA portals are explicitly not automated API connectors", () => {
  for (const id of ["nj-dca-bhi", "nj-dca-fire-safety", "nj-dca-elevator-safety"]) {
    const source = byId.get(id);
    assert.match(source.access, /manual/);
    assert.match(source.limitations.join(" "), /No documented public address-query API/i);
  }
});
