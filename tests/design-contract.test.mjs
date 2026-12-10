import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const [css, home, search, form, route, health, sourceList, sourceCatalog, design, sourcesPage] = await Promise.all([
  read("../src/app/globals.css"),
  read("../src/app/page.tsx"),
  read("../src/app/search/page.tsx"),
  read("../src/components/search-form.tsx"),
  read("../src/app/api/address-suggestions/route.ts"),
  read("../src/app/api/health/route.ts"),
  read("../src/components/source-list.tsx"),
  read("../data/sources/catalog.json"),
  read("../DESIGN.md"),
  read("../src/app/sources/page.tsx"),
]);

test("global styles use restrained palette, visible focus, and only a functional loading animation", () => {
  assert.match(css, /--blue:\s*#19586b/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /\.search-spinner[^{]*\{[^}]*animation:\s*ownr-spin/);
  assert.match(css, /@keyframes ownr-spin/);
  const componentStyles = css.replace(/:root\s*\{[^}]*\}/s, "");
  assert.doesNotMatch(componentStyles, /#[0-9a-f]{3,8}/i);
  assert.doesNotMatch(css, /transition:\s*all\b/i);
});

test("homepage has a single address-search task and no repetitive free/marketing sections", () => {
  assert.match(home, /Search building records/);
  assert.match(home, /SearchForm/);
  assert.doesNotMatch(home, /record-section|coverage-band|source-section|interpretation-band|home-footer/);
  assert.doesNotMatch(home, /\bfree\b|No account required|What the public record can show|Independent public-record research/i);
  assert.ok(home.includes("NYC has live HPD/DOB records; Yonkers has parcel lookup and City record links; New Jersey has address lookup only"));
});

test("address autocomplete is debounced, cancellable, accessible, and supports the three target areas", () => {
  assert.match(form, /api\/address-suggestions/);
  assert.match(form, /window\.setTimeout/);
  assert.match(form, /new URLSearchParams\(\{ q: value, region: suggestedRegion \}\)/);
  assert.ok(form.indexOf("setSuggestionsLoading(true)") < form.indexOf("window.setTimeout"), "loading state starts during debounce");
  assert.match(form, /AbortController/);
  assert.match(form, /aria-autocomplete="list"/);
  assert.match(form, /role="listbox"/);
  assert.ok(form.includes("Yonkers · parcel lookup + city portal"));
  assert.match(form, /New Jersey · address lookup only/);
  assert.match(form, /New York City · HPD\/DOB records/);
  assert.match(form, /LoaderCircle/);
  assert.match(form, /disabled=\{busy\}/);
  assert.match(form, /submitLock\.current/);
  assert.match(route, /photon\.komoot\.io\/api/);
  assert.match(route, /countrycode/);
  assert.match(route, /filterAddressSuggestions/);
  assert.match(route, /requestedRegion/);
  assert.match(route, /region:\s*"all"\s*\|\s*AddressRegion/);
  assert.match(route, /REGION_BOUNDS/);
  assert.match(route, /revalidate: 60/);
  assert.match(health, /addressAutocompleteJurisdictions/);
  assert.match(health, /plannedConditionRecordJurisdictions/);
});

test("record search remains honest about coverage and presents every HPD row in plain language", () => {
  assert.match(search, /SearchForm initialQuery=\{query\} initialRegion=\{region\} compact/);
  assert.match(search, /function displayBorough/);
  assert.match(search, /BRONX:\s*"Bronx"/);
  assert.match(search, /function propertyLocationText/);
  assert.match(search, /borough not confirmed/);
  assert.match(search, /Records for \${properties.length === 1/);
  assert.match(search, /function HpdViolationRow/);
  assert.equal((search.match(/<HpdViolationRow key=/g) ?? []).length, 2, "the first ten and expanded violations use the same plain-language row");
  assert.equal((search.match(/<HpdComplaintRow key=/g) ?? []).length, 2, "the first ten and expanded complaints use the same plain-language row");
  assert.doesNotMatch(search, /description=\{violation\.description\}/);
  assert.match(search, /How the records were checked/);
  assert.match(search, /source-technical-detail/);
  assert.match(search, /const sourceNames: Record<string, string>/);
  assert.match(search, /Class A residential units/);
  assert.match(search, /A complaint is something a person reported/);
  assert.doesNotMatch(search, /See original agency record/);
  assert.match(search, /condition-row-source-details/);
  assert.match(search, /Housing-code violations/);
  assert.match(search, /Housing complaints/);
  assert.match(search, /DOB violations, penalties & summonses/);
  assert.match(search, /A complaint is something a person reported/);
  assert.match(search, /“Open” or “closed” describes the agency’s record/);
  assert.match(search, /DOB NOW safety violation/);
  assert.match(search, /not connected yet/);
  assert.doesNotMatch(search, /Registered owner contacts|Owner portfolio/);
});

test("Yonkers search verifies parcels without claiming in-app condition history", async () => {
  const [service, searchPage, health, parcelConnector] = await Promise.all([
    read("../src/lib/search/service.ts"),
    read("../src/app/search/page.tsx"),
    read("../src/app/api/health/route.ts"),
    read("../src/lib/jurisdictions/yonkers/parcels.mjs"),
  ]);
  assert.match(service, /if \(region === "yonkers"\)[\s\S]*searchYonkersParcelAddress/);
  assert.match(searchPage, /Yonkers parcel lookup checked/);
  assert.match(searchPage, /region === "yonkers"\) return `Yonkers, NY/);
  assert.match(searchPage, /ReturnType<typeof searchYonkersParcelAddress>/);
  assert.match(searchPage, /full address history directly/);
  assert.match(searchPage, /File a new housing complaint/);
  assert.match(health, /parcelLookupJurisdictions: \["yonkers"\]/);
  assert.match(health, /liveConditionRecordJurisdictions: \["nyc"\]/);
  assert.doesNotMatch(parcelConnector, /ownerName|OWNERNAME/);
  assert.match(parcelConnector, /Yonkers building complaints and enforcement history are not available through a documented public address-query API/);
  assert.match(parcelConnector, /21 business days/);
});

test("secondary source page stays a concise catalog without generic marketing copy", () => {
  assert.match(sourcesPage, /<h1>Data sources<\/h1>/);
  assert.doesNotMatch(sourcesPage, /Start with the original record|This catalog documents the source agency/);
});

test("address suggestions are documented in the public source catalog", () => {
  assert.match(sourceCatalog, /osm-photon-address-suggestions/);
  assert.match(sourceCatalog, /Photon/);
  assert.match(sourceCatalog, /"integrationStatus": "in_progress"/);
  assert.match(sourceList, /sourceCatalog/);
  assert.match(design, /Address suggestions cover/);
  assert.match(design, /New York City, Yonkers, and New Jersey/);
});


test("record rows keep plain-language summaries uncluttered and hide technical IDs by default", async () => {
  const { readFile } = await import("node:fs/promises");
  const page = await readFile(new URL("../src/app/search/page.tsx", import.meta.url), "utf8");
  assert.match(page, /condition-row-summary/);
  assert.doesNotMatch(page, /See original agency record/);
  assert.match(page, /condition-row-source-details/);
  assert.doesNotMatch(page, /<strong>In plain language<\/strong>/);
  assert.doesNotMatch(page, /<strong>Record details<\/strong>/);
  assert.doesNotMatch(page, /HPD record #\{property\.buildingId\}/);
  assert.match(page, /HPD building record ID/);
});
