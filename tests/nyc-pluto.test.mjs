import test from "node:test";
import assert from "node:assert/strict";
import { buildNycPlutoWhere, searchNycPlutoAddress } from "../src/lib/jurisdictions/nyc/pluto.mjs";
import { parseNycAddress } from "../src/lib/jurisdictions/nyc/address-normalize.mjs";

function okJson(rows) {
  return async (url, options) => {
    okJson.lastUrl = new URL(url);
    okJson.lastOptions = options;
    return new Response(JSON.stringify(rows), { status: 200, headers: { "content-type": "application/json" } });
  };
}

test("PLUTO query is limited to explicit selected tax-lot fields and does not request owner data", () => {
  const parsed = parseNycAddress("475 Grand Ave, Bronx, NY 10453");
  const where = buildNycPlutoWhere(parsed);
  assert.match(where, /borough = 'BX'/);
  assert.match(where, /zipcode = '10453'/);
  assert.match(where, /475 GRAND AVE/);
});

test("PLUTO supports a numeric low endpoint for a tax-lot address range", () => {
  const parsed = parseNycAddress("475 Grand Avenue, Bronx");
  const where = buildNycPlutoWhere(parsed);
  assert.match(where, /475-% GRAND AVENUE/);
});

test("PLUTO result maps tax-lot land use and never requests owner fields", async () => {
  const fetchImpl = okJson([{
    borough: "BX", block: "03020", lot: "0012", address: "475 GRAND AVE", bldgclass: "A1", landuse: "01",
    taxclass: "1", unitsres: "1", unitstotal: "1", yearbuilt: "1920", numbldgs: "1", numfloors: "2", bbl: "2030200012", zipcode: "10453",
  }]);
  const result = await searchNycPlutoAddress("475 Grand Ave, Bronx, NY 10453", { fetchImpl });
  assert.equal(result.status, "success");
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].landUseLabel, "One- and two-family buildings");
  assert.equal(result.results[0].borough, "Bronx");
  assert.equal(result.results[0].residentialUnits, 1);
  assert.equal(result.results[0].buildingClass, "A1");
  const select = okJson.lastUrl.searchParams.get("$select");
  assert.ok(select.includes("landuse"));
  assert.ok(select.includes("bldgclass"));
  assert.ok(!select.toLowerCase().includes("owner"));
  assert.ok(!select.toLowerCase().includes("version"));
  assert.equal(okJson.lastUrl.searchParams.get("$limit"), "25");
});

test("PLUTO does not return a different borough or a different street address", async () => {
  const fetchImpl = okJson([
    { borough: "BK", block: "1", lot: "1", address: "475 GRAND AVE", bbl: "3000010001", landuse: "05" },
    { borough: "BX", block: "1", lot: "2", address: "475 GRAND STREET", bbl: "2000010002", landuse: "05" },
  ]);
  const result = await searchNycPlutoAddress("475 Grand Ave, Bronx, NY 10453", { fetchImpl });
  assert.equal(result.results.length, 0);
});

test("PLUTO source outage is unknown and not represented as a zero-match success", async () => {
  const fetchImpl = async () => { throw new Error("network unavailable"); };
  const result = await searchNycPlutoAddress("475 Grand Ave, Bronx, NY 10453", { fetchImpl });
  assert.equal(result.status, "source_unavailable");
  assert.equal(result.source.status, "unavailable");
  assert.match(result.message, /unavailable/);
});

test("PLUTO asks for borough or ZIP before searching an ambiguous NYC address", async () => {
  const result = await searchNycPlutoAddress("475 Grand Ave", { fetchImpl: async () => { throw new Error("must not fetch"); } });
  assert.equal(result.status, "locality_required");
  assert.equal(result.source.status, "not_searched");
  assert.match(result.source.error, /borough or a five-digit ZIP/i);
  assert.match(result.message, /borough or a five-digit ZIP/i);
});
