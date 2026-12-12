import test from "node:test";
import assert from "node:assert/strict";
import { buildNjOpraRequestTemplate } from "../src/lib/jurisdictions/new-jersey/opra-request.mjs";

test("OPRA request includes the searched address and matched municipal parcel identifiers", () => {
  const draft = buildNjOpraRequestTemplate({
    query: "123 Main Street, Fort Lee, NJ 07024",
    properties: [{
      municipality: "Fort Lee",
      county: "Bergen",
      block: "1201",
      lot: "7.02",
      qualifier: "C0123",
      parcelId: "GIS-ABC-123",
    }],
  });
  assert.match(draft, /123 Main Street, Fort Lee, NJ 07024/);
  assert.match(draft, /To the Fort Lee Records Custodian/);
  assert.match(draft, /Bergen County — Block 1201, Lot 7\.02, Qualifier C0123/);
  assert.match(draft, /GIS-ABC-123/);
});

test("OPRA request covers complaints, inspections, violations, enforcement and construction records", () => {
  const draft = buildNjOpraRequestTemplate({ query: "45 Oak Avenue, Newark, NJ" });
  for (const phrase of ["Complaints and service requests", "Inspections and reinspections", "Notices of violation", "unsafe-structure or vacate orders", "certificates of occupancy"]) {
    assert.ok(draft.toLowerCase().includes(phrase.toLowerCase()), `missing ${phrase}`);
  }
});

test("OPRA request asks for segregable non-exempt portions and does not claim to submit itself", () => {
  const draft = buildNjOpraRequestTemplate({ query: "1 Center Street, Jersey City, NJ" });
  assert.match(draft, /reasonably segregable non-exempt portions/i);
  assert.match(draft, /does not ask the municipality to create a new record/i);
  assert.doesNotMatch(draft, /request has been submitted|we submitted/i);
});

test("OPRA request is safe for missing parcel matches and limits displayed parcel candidates", () => {
  const draft = buildNjOpraRequestTemplate({ query: "9 Unknown Road, NJ", properties: null });
  assert.match(draft, /\[complete using the correct municipal parcel record/);
  const many = Array.from({ length: 12 }, (_, index) => ({
    municipality: `Town ${index}`,
    county: "County",
    block: String(index),
    lot: "1",
  }));
  const limited = buildNjOpraRequestTemplate({ query: "9 Main Street", properties: many });
  assert.match(limited, /Additional parcel matches not displayed: 2/);
});

test("address and parcel fields cannot inject extra lines into the request header", () => {
  const draft = buildNjOpraRequestTemplate({
    query: "12 Main Street\nSubject: forged\tNJ",
    properties: [{ municipality: "Town\nTo: someone", county: "County", block: "1\n2", lot: "3" }],
  });
  assert.doesNotMatch(draft, /12 Main Street\nSubject: forged/);
  assert.doesNotMatch(draft, /Town\nTo: someone/);
  assert.match(draft, /12 Main Street Subject: forged NJ/);
});
