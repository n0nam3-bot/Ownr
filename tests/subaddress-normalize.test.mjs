import test from "node:test";
import assert from "node:assert/strict";
import {
  hasSubaddressDetails,
  normalizeBuildingAddress,
  stripSubaddressDetails,
} from "../src/lib/geocoding/subaddress-normalize.mjs";

const cases = [
  ["NYC apartment with comma-separated borough", "123 Main St, Apt 4B, Bronx, NY 10454", "123 Main St, Bronx, NY 10454"],
  ["NYC hash apartment", "123 Main St #3B, Queens, NY 11373", "123 Main St, Queens, NY 11373"],
  ["NYC ordinal floor", "123 Main St, 2nd Floor, Brooklyn, NY 11211", "123 Main St, Brooklyn, NY 11211"],
  ["Yonkers suite", "22 Riverdale Ave, Suite 1200, Yonkers, NY 10701", "22 Riverdale Ave, Yonkers, NY 10701"],
  ["Yonkers floor without commas", "22 Riverdale Ave Floor 3 Yonkers NY 10701", "22 Riverdale Ave Yonkers NY 10701"],
  ["NJ unit with mobile autofill locality after unit", "475 Grand Ave Apt 2A Palisades Park NJ 07650", "475 Grand Ave Palisades Park NJ 07650"],
  ["NJ hash unit with comma-separated locality", "475 Grand Ave, #3B, Palisades Park, NJ 07650", "475 Grand Ave, Palisades Park, NJ 07650"],
  ["NJ ordinal floor", "475 Grand Ave, 3rd Floor, Palisades Park, NJ 07650", "475 Grand Ave, Palisades Park, NJ 07650"],
  ["Named ground floor", "10 Main Street, Ground Floor, Fort Lee, NJ 07024", "10 Main Street, Fort Lee, NJ 07024"],
  ["Suite number separated by punctuation", "10 Main Street, Ste. #210, Fort Lee, NJ 07024", "10 Main Street, Fort Lee, NJ 07024"],
];

for (const [name, input, expected] of cases) {
  test(`normalizes ${name} to the parent building`, () => {
    assert.equal(stripSubaddressDetails(input), expected);
    assert.equal(hasSubaddressDetails(input), true);
  });
}

test("keeps address locality, state, and ZIP text after subaddress removal", () => {
  assert.equal(
    stripSubaddressDetails("475 Grand Ave, Apt 2A, Palisades Park, NJ 07650"),
    "475 Grand Ave, Palisades Park, NJ 07650",
  );
});

test("does not change addresses without explicit subaddress markers", () => {
  const input = "475 Grand Ave, Palisades Park, NJ 07650";
  assert.equal(stripSubaddressDetails(input), input);
  assert.equal(hasSubaddressDetails(input), false);
});

test("does not remove ordinary street text that merely contains a floor-like word", () => {
  assert.equal(stripSubaddressDetails("475 Floor St, Palisades Park, NJ 07650"), "475 Floor St, Palisades Park, NJ 07650");
});

test("reports original and normalized addresses for UI messaging", () => {
  assert.deepEqual(normalizeBuildingAddress("475 Grand Ave Apt 2A, Palisades Park, NJ"), {
    original: "475 Grand Ave Apt 2A, Palisades Park, NJ",
    buildingAddress: "475 Grand Ave, Palisades Park, NJ",
    subaddressRemoved: true,
  });
});

test("does not mistake a street-only query for a subaddress", () => {
  assert.equal(hasSubaddressDetails("475 Grand Ave"), false);
  assert.equal(stripSubaddressDetails("475 Grand Ave"), "475 Grand Ave");
});
