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
const njPage = readFileSync(new URL("../src/app/new-jersey-search/page.tsx", import.meta.url), "utf8");

test("normalizes official municipality prefixes and suffixes", () => {
  assert.equal(normalizeNjMunicipalityName("City of Jersey City"), "JERSEY CITY");
  assert.equal(normalizeNjMunicipalityName("JERSEY CITY"), "JERSEY CITY");
  assert.equal(normalizeNjMunicipalityName("Jersey City, NJ"), "JERSEY CITY NJ");
  assert.equal(normalizeNjMunicipalityName(null), "");
});

test("resolves the registry from exact NJGIN municipality values", () => {
  const matches = resolveNjMunicipalitySources(
    [{ municipality: "JERSEY CITY" }],
    registry.municipalities,
  );
  assert.deepEqual(matches.map((entry) => entry.id), ["jersey-city"]);
});

test("resolves official municipality aliases without fuzzy city-name matches", () => {
  assert.equal(
    resolveNjMunicipalitySources([{ municipality: "City of Jersey City" }], registry.municipalities).length,
    1,
  );
  assert.equal(
    resolveNjMunicipalitySources([{ municipality: "Jersey City Heights" }], registry.municipalities).length,
    0,
  );
  assert.equal(
    resolveNjMunicipalitySources([{ municipality: "New Jersey City" }], registry.municipalities).length,
    0,
  );
});

test("returns no registry entries when no matched NJGIN parcels are available", () => {
  assert.deepEqual(resolveNjMunicipalitySources([], registry.municipalities), []);
  assert.deepEqual(resolveNjMunicipalitySources([{ municipality: null }], registry.municipalities), []);
  assert.deepEqual(resolveNjMunicipalitySources(null, registry.municipalities), []);
});

test("deduplicates municipality matches across multiple parcel candidates", () => {
  const matches = resolveNjMunicipalitySources(
    [{ municipality: "Jersey City" }, { municipality: "City of Jersey City" }],
    registry.municipalities,
  );
  assert.equal(matches.length, 1);
});

test("keeps all Jersey City sources manual and gates SeeClickFix API reuse", () => {
  const jerseyCity = registry.municipalities.find((entry) => entry.id === "jersey-city");
  assert.ok(jerseyCity);
  assert.equal(jerseyCity.sources.length, 3);
  assert.ok(jerseyCity.sources.every((source) => ["manual_only", "manual_public_search"].includes(source.accessStatus)));
  const seeClickFix = jerseyCity.sources.find((source) => source.id === "jersey-city-seeclickfix");
  assert.equal(seeClickFix.apiReview.status, "review_required_before_automation");
  assert.equal(seeClickFix.apiReview.apiStatus, "Not queried by Ownr");
  assert.match(seeClickFix.apiReview.license, /Noncommercial-Share Alike/);
});


test("NJ results page renders the registry panel from matched parcel municipalities only", () => {
  assert.match(njPage, /resolveNjMunicipalitySources\(result\.properties, njMunicipalRegistry\.municipalities\)/);
  assert.match(njPage, /<MunicipalSourceAccess result=\{result\} \/>/);
  assert.match(njPage, /Manual access only/);
  assert.match(njPage, /Resident reports are not proof of a violation, inspection, or enforcement action/);
  assert.doesNotMatch(njPage, /fetch\(['"]https:\/\/seeclickfix\.com\/api/);
});

test("New Jersey results page has a CSS-module rule for every referenced class", () => {
  const css = readFileSync(new URL("../src/app/new-jersey-search/page.module.css", import.meta.url), "utf8");
  const classNames = [...njPage.matchAll(/styles\.([A-Za-z_][A-Za-z0-9_]*)/g)].map((match) => match[1]);
  for (const className of new Set(classNames)) {
    assert.match(css, new RegExp(`\\.${className}(?:\\s|\\{|:|\\[)`), `Missing CSS class: ${className}`);
  }
  assert.match(css, /\.records\s*\{[^}]*display:\s*flex/s, "Record rows must stay in a simple vertical list");
  assert.match(css, /\.intro h1\s*\{[^}]*font-family:\s*var\(--body-face\)/s, "Page headings must use the system sans-serif stack");
  assert.doesNotMatch(css, /\.records\s*\{[^}]*display:\s*grid/s, "Avoid decorative record-card grids");
});
