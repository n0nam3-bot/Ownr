import test from "node:test";
import assert from "node:assert/strict";
import {
  hasNewJerseyUnitDetails,
  matchesNewJerseyAddressSuggestion,
  normalizeNewJerseyGeocoderSuggestions,
  stripNewJerseyUnitDetails,
} from "../src/lib/geocoding/new-jersey-address.mjs";

const geocoderFixture = [
  { text: "475 Grand Ave, Palisades Park, New Jersey, 07650", magicKey: "palisades-475", isCollection: false },
  { text: "475 Grand Ave, Leonia, New Jersey, 07605", magicKey: "leonia-475", isCollection: false },
  { text: "475 Grand Ave, Bronx, New York, 10451", magicKey: "bronx-475", isCollection: false },
  { text: "Apartments, Palisades Park, New Jersey", magicKey: "poi", isCollection: true },
];

test("strips comma-separated apartment details while retaining municipality and ZIP", () => {
  assert.equal(stripNewJerseyUnitDetails("475 Grand Ave, Apt 2A, Palisades Park, NJ 07650"), "475 Grand Ave, Palisades Park, NJ 07650");
});

test("strips unit details inserted before municipality in mobile autofill", () => {
  assert.equal(stripNewJerseyUnitDetails("475 Grand Ave Apt 2A Palisades Park NJ 07650"), "475 Grand Ave Palisades Park NJ 07650");
});

test("strips floor labels before or after the municipality", () => {
  assert.equal(stripNewJerseyUnitDetails("475 Grand Ave, 3rd Floor, Palisades Park, NJ"), "475 Grand Ave, Palisades Park, NJ");
  assert.equal(stripNewJerseyUnitDetails("475 Grand Ave Floor 3 Palisades Park NJ"), "475 Grand Ave Palisades Park NJ");
});

test("strips hash-style apartment values and preserves the parent building", () => {
  assert.equal(stripNewJerseyUnitDetails("475 Grand Ave #3B, Palisades Park, NJ"), "475 Grand Ave, Palisades Park, NJ");
});

test("leaves an address unchanged when there is no unit or floor suffix", () => {
  assert.equal(stripNewJerseyUnitDetails("475 Grand Ave, Palisades Park, NJ 07650"), "475 Grand Ave, Palisades Park, NJ 07650");
  assert.equal(hasNewJerseyUnitDetails("475 Grand Ave, Palisades Park, NJ 07650"), false);
});

test("detects when a unit or floor was removed", () => {
  assert.equal(hasNewJerseyUnitDetails("475 Grand Ave Apt 2A Palisades Park NJ"), true);
  assert.equal(hasNewJerseyUnitDetails("475 Grand Ave, 2nd Floor, Palisades Park NJ"), true);
});

test("normalizes the Palisades Park result to the parent building address", () => {
  const result = normalizeNewJerseyGeocoderSuggestions(
    geocoderFixture,
    "475 Grand Ave Apt 2A Palisades Park",
    { requireLocalityInQuery: true },
  );
  assert.equal(result.length, 1);
  assert.equal(result[0].label, "475 Grand Ave, Palisades Park, NJ 07650");
  assert.equal(result[0].regionId, "new_jersey");
});

test("does not substitute Leonia for Palisades Park", () => {
  const result = normalizeNewJerseyGeocoderSuggestions(
    geocoderFixture,
    "475 Grand Ave, Palisades Park",
    { requireLocalityInQuery: true },
  );
  assert.equal(result.length, 1);
  assert.equal(result[0].locality, "Palisades Park");
});

test("does not return NJ matches for an NYC locality in automatic mode", () => {
  const result = normalizeNewJerseyGeocoderSuggestions(
    geocoderFixture,
    "475 Grand Ave, Bronx",
    { requireLocalityInQuery: true },
  );
  assert.deepEqual(result, []);
});

test("allows a user-selected New Jersey area to suggest the parent address without a city", () => {
  const result = normalizeNewJerseyGeocoderSuggestions(geocoderFixture, "475 Grand Ave", {
    requireLocalityInQuery: false,
  });
  assert.ok(result.some((item) => item.locality === "Palisades Park"));
  assert.ok(result.some((item) => item.locality === "Leonia"));
});

test("expands common street suffix variants before comparing candidates", () => {
  const result = normalizeNewJerseyGeocoderSuggestions(
    [{ text: "475 Grand Avenue, Palisades Park, New Jersey, 07650", magicKey: "ave", isCollection: false }],
    "475 Grand Ave, Palisades Park",
    { requireLocalityInQuery: true },
  );
  assert.equal(result.length, 1);
});

test("rejects candidates that do not match the typed street address", () => {
  const result = normalizeNewJerseyGeocoderSuggestions(
    [{ text: "500 Grand Ave, Palisades Park, New Jersey, 07650", magicKey: "wrong-house", isCollection: false }],
    "475 Grand Ave Palisades Park",
    { requireLocalityInQuery: true },
  );
  assert.deepEqual(result, []);
});


test("matches the correct NJ suggestion for a current query and rejects stale suggestions", () => {
  const results = normalizeNewJerseyGeocoderSuggestions(geocoderFixture, "475 Grand Ave, Palisades Park", { requireLocalityInQuery: true });
  assert.equal(matchesNewJerseyAddressSuggestion(results[0], "475 Grand Ave Apt 2A, Palisades Park"), true);
  assert.equal(matchesNewJerseyAddressSuggestion(results[0], "500 Grand Ave, Palisades Park"), false);
  assert.equal(matchesNewJerseyAddressSuggestion(results[0], "475 Grand Ave, Leonia"), false);
});
