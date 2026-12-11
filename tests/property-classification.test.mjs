import test from "node:test";
import assert from "node:assert/strict";
import {
  describeNjPropertyClass,
  describeNysPropertyClass,
  describeNycPlutoLandUse,
} from "../src/lib/property-classification.mjs";

test("NJ MOD-IV classes distinguish residential, commercial, industrial, and apartment parcels", () => {
  assert.equal(describeNjPropertyClass("2"), "Residential property");
  assert.equal(describeNjPropertyClass("4A"), "Commercial property");
  assert.equal(describeNjPropertyClass("4B"), "Industrial property");
  assert.equal(describeNjPropertyClass("4C"), "Apartment property");
  assert.equal(describeNjPropertyClass("1"), "Vacant land");
  assert.equal(describeNjPropertyClass("unknown"), null);
});

test("NYS assessment classes identify common house, apartment, and business premises types", () => {
  assert.equal(describeNysPropertyClass("210"), "One-family year-round residence");
  assert.equal(describeNysPropertyClass("220"), "Two-family year-round residence");
  assert.equal(describeNysPropertyClass("411"), "Apartments");
  assert.equal(describeNysPropertyClass("421"), "Restaurant");
  assert.equal(describeNysPropertyClass("464"), "Office building");
  assert.equal(describeNysPropertyClass("481"), "Downtown mixed-use row building (attached)");
  assert.match(describeNysPropertyClass("299"), /Residential-category/);
  assert.match(describeNysPropertyClass("499"), /Commercial-category/);
  assert.equal(describeNysPropertyClass("999"), null);
});

test("NYC PLUTO land-use codes distinguish houses, multifamily, mixed-use, business, and industrial lots", () => {
  assert.equal(describeNycPlutoLandUse("01"), "One- and two-family buildings");
  assert.equal(describeNycPlutoLandUse("03"), "Multi-family elevator buildings");
  assert.equal(describeNycPlutoLandUse("04"), "Mixed residential and commercial buildings");
  assert.equal(describeNycPlutoLandUse("05"), "Commercial and office buildings");
  assert.equal(describeNycPlutoLandUse("06"), "Industrial and manufacturing buildings");
  assert.equal(describeNycPlutoLandUse("99"), null);
});
