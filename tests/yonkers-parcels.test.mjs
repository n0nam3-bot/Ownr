import test from "node:test";
import assert from "node:assert/strict";
import {
  buildYonkersParcelWhere,
  describeYonkersPropertyClass,
  parseYonkersAddress,
  searchYonkersParcelAddress,
} from "../src/lib/jurisdictions/yonkers/parcels.mjs";

const parcelAttributes = {
  SBL: "2.-2500-1",
  PRINTKEY: "2.-2500-1",
  SWIS: "551800",
  PROPADDRESS: "679 WARBURTON AVE",
  PROPAPT: null,
  PROPCITY: "YONKERS",
  PROPZIP: "10701",
  PROPERTYCLASS: "210",
  MUNNAME: "Yonkers",
  CITYTOWN_NAME: "Yonkers",
  CITYTOWN_SWIS: "551800",
  STATE: "NY",
  MUN: "YON",
  OBJECTID: 12345,
};

function response(features) {
  return { ok: true, status: 200, json: async () => ({ features }) };
}

test("parses a full Yonkers address and removes city, state, ZIP, and unit", () => {
  assert.deepEqual(parseYonkersAddress("679 Warburton Ave Apt 2B, Yonkers, NY 10701"), {
    houseNumber: "679",
    street: "WARBURTON AVE",
    streetVariants: ["WARBURTON AVE", "WARBURTON AVENUE"],
    displayLine: "679 WARBURTON AVE",
  });
});

test("supports street suffix variants for parcel matching", () => {
  const parsed = parseYonkersAddress("1102 Warburton Avenue, Yonkers, NY");
  assert.deepEqual(parsed.streetVariants, ["WARBURTON AVENUE", "WARBURTON AVE"]);
});

test("rejects incomplete addresses without a house number", () => {
  assert.equal(parseYonkersAddress("Warburton Avenue, Yonkers, NY"), null);
  assert.equal(parseYonkersAddress(null), null);
});

test("builds a safely quoted ArcGIS address filter", () => {
  const parsed = parseYonkersAddress("12 O'Brien Street, Yonkers, NY");
  const where = buildYonkersParcelWhere(parsed);
  assert.match(where, /O''BRIEN/);
  assert.ok(where.startsWith("("));
  assert.ok(where.includes("UPPER(PROPADDRESS) LIKE"));
});

test("queries the public Yonkers parcel layer and maps only renter-relevant parcel fields", async () => {
  let requestedUrl;
  const result = await searchYonkersParcelAddress("679 Warburton Ave, Yonkers, NY 10701", {
    fetchImpl: async (url) => {
      requestedUrl = new URL(url);
      return response([{ attributes: parcelAttributes }]);
    },
  });

  assert.equal(result.status, "partial");
  assert.equal(result.region, "yonkers");
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].address, "679 WARBURTON AVE");
  assert.equal(result.results[0].parcelId, "2.-2500-1");
  assert.equal(result.results[0].propertyClass, "210");
  assert.equal(result.results[0].propertyClassLabel, null);
  assert.equal(Object.hasOwn(result.results[0], "ownerName"), false);
  assert.equal(result.conditionHistory.complaintHistoryAvailableInline, false);
  assert.equal(result.conditionHistory.violationHistoryAvailableInline, false);
  assert.equal(requestedUrl.searchParams.get("f"), "json");
  assert.equal(requestedUrl.searchParams.get("returnGeometry"), "false");
  assert.ok(requestedUrl.searchParams.get("outFields").includes("SBL"));
  assert.equal(requestedUrl.searchParams.get("outFields").includes("OWNERNAME"), false);
  assert.equal(result.sources.yonkersParcels.status, "retrieved");
});

test("returns not_found when the public parcel layer has no exact address match", async () => {
  const result = await searchYonkersParcelAddress("99 Not-A-Real Street, Yonkers, NY", {
    fetchImpl: async () => response([]),
  });
  assert.equal(result.status, "not_found");
  assert.equal(result.results.length, 0);
  assert.ok(result.sourceLinks.citySquared);
});

test("returns source_unavailable instead of inventing a parcel result on a failed query", async () => {
  const result = await searchYonkersParcelAddress("679 Warburton Ave", {
    fetchImpl: async () => ({ ok: false, status: 503, json: async () => ({}) }),
  });
  assert.equal(result.status, "source_unavailable");
  assert.equal(result.sources.yonkersParcels.status, "unavailable");
  assert.equal(result.results.length, 0);
});

test("identifies that city condition history is portal-linked, not integrated", async () => {
  const result = await searchYonkersParcelAddress("679 Warburton Ave", {
    fetchImpl: async () => response([{ attributes: parcelAttributes }]),
  });
  const limitationText = result.limitations.join(" ");
  assert.match(limitationText, /documented public address-query API/);
  assert.match(limitationText, /21 business days/);
  assert.ok(result.sourceLinks.violationsRegistry);
  assert.ok(result.sourceLinks.housingComplaintForm);
});

test("translates only verified New York property class descriptions", () => {
  assert.equal(describeYonkersPropertyClass("411"), "Apartments");
  assert.equal(describeYonkersPropertyClass("999"), null);
  assert.equal(describeYonkersPropertyClass(null), null);
});
