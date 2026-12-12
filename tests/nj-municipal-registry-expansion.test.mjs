import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  normalizeNjMunicipalityName,
  resolveNjMunicipalitySources,
} from "../src/lib/jurisdictions/new-jersey/municipal-registry.mjs";

const registry = JSON.parse(
  readFileSync(new URL("../data/sources/nj-municipal-registry.json", import.meta.url), "utf8"),
);
const towns = registry.municipalities;
const stateSources = JSON.parse(
  readFileSync(new URL("../data/sources/new-jersey.json", import.meta.url), "utf8"),
);
const byId = (id) => towns.find((entry) => entry.id === id);

test("registry stays explicitly partial and preserves the NJGIN exact-match rule", () => {
  assert.equal(registry.registryStatus, "pilot_not_statewide");
  assert.match(registry.matchingRule, /exactly matches/i);
});

test("Hoboken is selected only from a matching NJGIN municipality", () => {
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "HOBOKEN" }], towns).map((entry) => entry.id),
    ["hoboken"],
  );
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "City of Hoboken" }], towns).map((entry) => entry.id),
    ["hoboken"],
  );
});

test("Newark is selected only from a matching NJGIN municipality", () => {
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "NEWARK" }], towns).map((entry) => entry.id),
    ["newark"],
  );
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "City of Newark" }], towns).map((entry) => entry.id),
    ["newark"],
  );
});

test("Hillsborough is selected only from an exact NJGIN municipality value", () => {
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "HILLSBOROUGH" }], towns).map((entry) => entry.id),
    ["hillsborough"],
  );
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "Township of Hillsborough" }], towns).map((entry) => entry.id),
    ["hillsborough"],
  );
});

test("Jersey City matching and alias behavior remain unchanged", () => {
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "City of Jersey City" }], towns).map((entry) => entry.id),
    ["jersey-city"],
  );
  assert.equal(normalizeNjMunicipalityName("JERSEY CITY"), "JERSEY CITY");
});

test("municipality resolution rejects fuzzy, neighboring, or incomplete values", () => {
  for (const municipality of ["Newark Heights", "Hoboken Township Annex", "New Jersey", "Jersey City Heights", ""]) {
    assert.deepEqual(resolveNjMunicipalitySources([{ municipality }], towns), []);
  }
  assert.deepEqual(resolveNjMunicipalitySources([], towns), []);
  assert.deepEqual(resolveNjMunicipalitySources([{ municipality: null }], towns), []);
  assert.deepEqual(resolveNjMunicipalitySources(null, towns), []);
});

test("duplicate matched parcel candidates produce one source panel per municipality", () => {
  const matches = resolveNjMunicipalitySources(
    [
      { municipality: "Hoboken" },
      { municipality: "CITY OF HOBOKEN" },
      { municipality: "Newark" },
      { municipality: "City of Newark" },
    ],
    towns,
  );
  assert.deepEqual(matches.map((entry) => entry.id), ["newark", "hoboken"]);
});

test("all municipal registry links remain manual and outside automated result counts", () => {
  assert.equal(towns.length, 7);
  for (const municipality of towns) {
    assert.equal(municipality.verificationStatus, "official_sources_verified_manual_only");
    assert.ok(municipality.sources.length >= 2);
    assert.ok(municipality.sources.every((source) => ["manual_only", "manual_public_search"].includes(source.accessStatus)));
  }
});

test("Hoboken SDL portal describes intake and permit information, not a public case archive", () => {
  const source = byId("hoboken").sources.find((item) => item.id === "hoboken-sdl-citizen-portal");
  assert.ok(source);
  assert.equal(source.accessStatus, "manual_only");
  assert.ok(source.links.some((link) => link.url === "https://hobokennj.gov/sdl-portal"));
  assert.match(source.summary, /account is required/i);
  assert.match(source.summary, /not documented as a public archive/i);
});

test("Hoboken OPRA source links the official city page and request form", () => {
  const source = byId("hoboken").sources.find((item) => item.id === "hoboken-opra-records");
  assert.ok(source);
  assert.ok(source.links.some((link) => link.url === "https://www.hobokennj.gov/resources/access-public-records"));
  assert.ok(source.links.some((link) => link.url === "https://hoboken.seamlessdocs.com/f/opra"));
  assert.match(source.contact, /cityclerk@hobokennj\.gov/);
});

test("Newark sources provide the official code-enforcement contact and OPRA route", () => {
  const sources = byId("newark").sources;
  const code = sources.find((item) => item.id === "newark-code-enforcement");
  const opra = sources.find((item) => item.id === "newark-opra-records");
  assert.ok(code && opra);
  assert.match(code.contact, /973-733-3813/);
  assert.ok(code.links.some((link) => link.url.includes("newarknj.gov/544/")));
  assert.ok(opra.links.some((link) => link.url.includes("main.govpilot.com/web/public/")));
  assert.match(opra.summary, /not a searchable property-history database/i);
});

test("Newark official Non-Compliant Landlord List is manual-only and its aggregate measures are not assigned to an address", () => {
  const source = byId("newark").sources.find((item) => item.id === "newark-non-compliant-landlord-list");
  assert.ok(source);
  assert.equal(source.accessStatus, "manual_only");
  assert.ok(source.links.some((link) => link.url === "https://www.newarknj.gov/666/City-of-Newark-Non-Compliant-Landlord-Li"));
  assert.match(source.summary, /property addresses.*summary measures/i);
  assert.match(source.limitations.join(" "), /rolling 12-month/i);
  assert.match(source.limitations.join(" "), /aggregated.*multiple properties/i);
  assert.match(source.limitations.join(" "), /not a final legal determination/i);
  assert.match(source.limitations.join(" "), /does not ingest or reproduce.*severity scores/i);
});

test("Newark retail food inspection lookup is manual, address-searchable, and distinct from building-code history", () => {
  const source = byId("newark").sources.find((item) => item.id === "newark-health-inspection-lookup");
  assert.ok(source);
  assert.equal(source.accessStatus, "manual_public_search");
  assert.equal(source.category, "retail_food_establishment_inspection_reports");
  assert.ok(source.links.some((link) => link.url === "https://www.newarknj.gov/205/Health-Inspection-Lookup"));
  assert.match(source.summary, /Retail Food Establishments/i);
  assert.match(source.summary, /address or name/i);
  assert.match(source.limitations.join(" "), /does not cover every commercial business/i);
  assert.match(source.limitations.join(" "), /unrelated tenants, residential units, or the structural condition/i);
  assert.match(source.limitations.join(" "), /does not query, scrape, parse, cache, or count/i);
});

test("SeeClickFix remains gated against automated Ownr reuse", () => {
  const source = byId("jersey-city").sources.find((item) => item.id === "jersey-city-seeclickfix");
  assert.ok(source);
  assert.equal(source.apiReview.status, "review_required_before_automation");
  assert.equal(source.apiReview.apiStatus, "Not queried by Ownr");
  assert.match(source.apiReview.license, /Noncommercial-Share Alike/);
});


test("Jersey City open-data zoning approvals are exposed as a narrow manual dataset", () => {
  const source = byId("jersey-city").sources.find((item) => item.id === "jersey-city-open-data-zoning-approvals");
  assert.ok(source);
  assert.equal(source.accessStatus, "manual_public_search");
  assert.ok(source.links.some((link) => link.url.includes("data.jerseycitynj.gov/explore/assets/zoning-driveways-and-carports")));
  assert.ok(source.links.some((link) => link.url.includes("/api/explore/v2.1/catalog/datasets/zoning-driveways-and-carports/records")));
  assert.match(source.summary, /street name\/number.*block, lot, status, and permit/i);
  assert.match(source.limitations.join(" "), /not a general building-permit feed/i);
  assert.match(source.limitations.join(" "), /ODC-BY/i);
  assert.match(source.limitations.join(" "), /Ownr has not validated live responses/i);
});

test("Hillsborough manual sources distinguish open-data index, building department, and OPRA", () => {
  const sources = byId("hillsborough").sources;
  const openData = sources.find((item) => item.id === "hillsborough-open-data-portal");
  const building = sources.find((item) => item.id === "hillsborough-building-permits-inspections");
  const opra = sources.find((item) => item.id === "hillsborough-opra-records");
  assert.ok(openData && building && opra);
  assert.ok(openData.links.some((link) => link.url.includes("/government/open-dat-portal")));
  assert.ok(building.links.some((link) => link.url.includes("/235-permits")));
  assert.match(building.summary, /performs inspections/i);
  assert.match(building.summary, /violation notices and penalties/i);
  assert.ok(opra.links.some((link) => link.url.includes("/240-opra-request-2")));
  assert.match(opra.limitations.join(" "), /commercial purpose/i);
});



test("Bayonne is selected from exact NJGIN municipality values and exposes manual official routes", () => {
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "BAYONNE CITY" }], towns).map((entry) => entry.id),
    ["bayonne"],
  );
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "City of Bayonne" }], towns).map((entry) => entry.id),
    ["bayonne"],
  );
  const sources = byId("bayonne").sources;
  const code = sources.find((item) => item.id === "bayonne-code-enforcement-division");
  const building = sources.find((item) => item.id === "bayonne-building-department");
  const opra = sources.find((item) => item.id === "bayonne-opra-records");
  assert.ok(code && building && opra);
  assert.match(code.summary, /August 2026/);
  assert.ok(code.links.some((link) => link.url.includes("News/View/12397")));
  assert.match(building.summary, /conducts inspections/i);
  assert.ok(opra.links.some((link) => link.url.endsWith("/forms/opra.pdf")));
});

test("East Orange exposes housing-inspection notices, summonses, property maintenance, and OPRA", () => {
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "EAST ORANGE CITY" }], towns).map((entry) => entry.id),
    ["east-orange"],
  );
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "City of East Orange" }], towns).map((entry) => entry.id),
    ["east-orange"],
  );
  const sources = byId("east-orange").sources;
  const inspections = sources.find((item) => item.id === "east-orange-housing-inspections");
  const enforcement = sources.find((item) => item.id === "east-orange-code-enforcement");
  const opra = sources.find((item) => item.id === "east-orange-opra-records");
  assert.ok(inspections && enforcement && opra);
  assert.match(inspections.summary, /Notice of Code Violations/i);
  assert.match(inspections.summary, /summons/i);
  assert.match(enforcement.summary, /residential, commercial, vacant, and abandoned/i);
  assert.match(opra.contact, /opra\.request@eastorange-nj\.gov/);
  assert.ok(opra.links.some((link) => link.url.includes("DocumentCenter/View/2739")));
});

test("Fort Lee exposes building inspections, rental compliance forms, and Borough OPRA", () => {
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "BOROUGH OF FORT LEE" }], towns).map((entry) => entry.id),
    ["fort-lee"],
  );
  assert.deepEqual(
    resolveNjMunicipalitySources([{ municipality: "Fort Lee Borough" }], towns).map((entry) => entry.id),
    ["fort-lee"],
  );
  const sources = byId("fort-lee").sources;
  const building = sources.find((item) => item.id === "fort-lee-building-department");
  const compliance = sources.find((item) => item.id === "fort-lee-property-compliance-forms");
  const opra = sources.find((item) => item.id === "fort-lee-opra-records");
  assert.ok(building && compliance && opra);
  assert.match(building.summary, /licensed by New Jersey/i);
  assert.match(compliance.summary, /Certificate of Compliance for Rentals/i);
  assert.ok(opra.links.some((link) => link.url.includes("Open-Public-Records-Act-OPRA-Request")));
});

test("NJDEP environmental reports remain a separate manual catalogue source", () => {
  const source = stateSources.find((item) => item.id === "njdep-environmental-compliance-reports");
  assert.ok(source);
  assert.equal(source.integrationStatus, "catalogued");
  assert.equal(source.access, "official_public_report_portal_manual_lookup");
  assert.match(source.category, /environmental_incidents_inspections_violations_and_enforcement/);
  assert.match(source.limitations.join(" "), /not.*municipal housing-code/i);
  assert.match(source.limitations.join(" "), /proximity/i);
  assert.equal(towns.some((municipality) => municipality.sources.some((entry) => entry.id === source.id)), false);
});
