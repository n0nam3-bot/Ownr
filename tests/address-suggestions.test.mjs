import test from "node:test";
import assert from "node:assert/strict";
import { filterAddressSuggestions, inferRegionFromAddress, normalizePhotonFeatures } from "../src/lib/geocoding/photon.mjs";

const feature = (overrides = {}) => ({
  type: "Feature",
  geometry: { type: "Point", coordinates: [-73.99, 40.73] },
  properties: {
    housenumber: "100",
    street: "Broadway",
    city: "New York",
    district: "Manhattan",
    county: "New York County",
    state: "New York",
    country: "United States",
    countrycode: "US",
    osm_type: "N",
    osm_id: 123,
    postcode: "10007",
    ...overrides,
  },
});

test("normalizes building addresses in NYC, Yonkers, and New Jersey", () => {
  const results = normalizePhotonFeatures([
    feature(),
    feature({ housenumber: "40", street: "South Broadway", city: "Yonkers", district: "Getty Square", county: "Westchester County", postcode: "10701", osm_id: 124 }),
    feature({ housenumber: "25", street: "Journal Square", city: "Jersey City", district: "Hudson County", county: "Hudson County", state: "New Jersey", osm_id: 125, postcode: "07306" }),
  ]);

  assert.deepEqual(results.map((result) => result.regionId), ["nyc", "yonkers", "new_jersey"]);
  assert.equal(results[0].label, "100 Broadway, Manhattan, NY 10007");
  assert.equal(results[1].label, "40 South Broadway, Yonkers, NY 10701");
  assert.equal(results[2].label, "25 Journal Square, Jersey City, NJ 07306");
});

test("excludes non-US, unsupported regions, and non-address place results", () => {
  const results = normalizePhotonFeatures([
    feature({ countrycode: "CA" }),
    feature({ state: "Pennsylvania", city: "Philadelphia", district: "Center City", county: "Philadelphia County" }),
    feature({ housenumber: "", street: "Broadway" }),
    feature({ street: "Broadway", housenumber: "", name: "Broadway" }),
    feature({ street: "Broadway", housenumber: "100", city: "White Plains", district: "Westchester", county: "Westchester County", state: "New York" }),
  ]);
  assert.deepEqual(results, []);
});

test("deduplicates normalized suggestions and caps the result list at eight", () => {
  const duplicate = feature({ osm_id: 999 });
  const inputs = [feature(), duplicate, ...Array.from({ length: 10 }, (_, index) => feature({
    housenumber: String(200 + index),
    street: `Broadway ${index}`,
    osm_id: String(2000 + index),
  }))];
  const results = normalizePhotonFeatures(inputs);
  assert.equal(results.length, 8);
  assert.equal(results[0].label, "100 Broadway, Manhattan, NY 10007");
  assert.notEqual(results[0].label, results[1].label);
});

test("infers a jurisdiction from a typed complete address when no suggestion is selected", () => {
  assert.equal(inferRegionFromAddress("40 South Broadway, Yonkers, NY 10701"), "yonkers");
  assert.equal(inferRegionFromAddress("25 Journal Square, Jersey City, NJ 07306"), "new_jersey");
  assert.equal(inferRegionFromAddress("100 Broadway, Manhattan, NY 10007"), "nyc");
  assert.equal(inferRegionFromAddress("100 Main Street, Anytown"), "all");
});

test("filters suggestions to the selected jurisdiction without altering automatic search", () => {
  const results = normalizePhotonFeatures([
    feature(),
    feature({ housenumber: "40", street: "South Broadway", city: "Yonkers", district: "Getty Square", county: "Westchester County", postcode: "10701", osm_id: 124 }),
    feature({ housenumber: "25", street: "Journal Square", city: "Jersey City", district: "Hudson County", county: "Hudson County", state: "New Jersey", osm_id: 125, postcode: "07306" }),
  ]);
  assert.equal(filterAddressSuggestions(results, "yonkers").length, 1);
  assert.equal(filterAddressSuggestions(results, "new_jersey")[0].regionId, "new_jersey");
  assert.equal(filterAddressSuggestions(results, "all").length, 3);
});

test("Bronx ZIP codes override the ambiguous postal city New York", () => {
  const bronx = normalizePhotonFeatures([
    feature({ city: "New York", district: "", county: "", postcode: "10453", osm_id: 501 }),
  ]);
  assert.equal(bronx[0].locality, "Bronx");
  assert.equal(bronx[0].label, "100 Broadway, Bronx, NY 10453");

  const manhattan = normalizePhotonFeatures([
    feature({ city: "New York", district: "", county: "", postcode: "10013", osm_id: 502 }),
  ]);
  assert.equal(manhattan[0].locality, "Manhattan");
});


test("specific Bronx district and county labels take priority over the generic New York postal city", () => {
  const districtMatch = normalizePhotonFeatures([
    feature({ city: "New York", district: "The Bronx", county: "Bronx County", postcode: "10453", osm_id: 503 }),
  ]);
  assert.equal(districtMatch[0].locality, "Bronx");
  assert.equal(districtMatch[0].label, "100 Broadway, Bronx, NY 10453");

  const countyMatch = normalizePhotonFeatures([
    feature({ city: "New York", district: "", county: "Bronx County", postcode: "", osm_id: 504 }),
  ]);
  assert.equal(countyMatch[0].locality, "Bronx");
});


test("does not mislabel Nassau ZIP codes as Queens when the city is only the generic New York label", () => {
  const outsideQueens = normalizePhotonFeatures([
    feature({ city: "New York", district: "", county: "", postcode: "11001", osm_id: 505 }),
  ]);
  assert.equal(outsideQueens.length, 1);
  assert.equal(outsideQueens[0].locality, "New York City");
  assert.notEqual(outsideQueens[0].locality, "Queens");

  const queens = normalizePhotonFeatures([
    feature({ city: "New York", district: "", county: "", postcode: "11004", osm_id: 506 }),
  ]);
  assert.equal(queens[0].locality, "Queens");
});


test("uses specific borough data instead of a generic postal city even when ZIP inference is not available", () => {
  const bronxByCounty = normalizePhotonFeatures([
    feature({ city: "New York", district: "", county: "Bronx County", postcode: "", osm_id: 507 }),
  ]);
  assert.equal(bronxByCounty[0].label, "100 Broadway, Bronx, NY");
});
