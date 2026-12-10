import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const [css, home, search, form, sourceList, design] = await Promise.all([
  read("../src/app/globals.css"),
  read("../src/app/page.tsx"),
  read("../src/app/search/page.tsx"),
  read("../src/components/search-form.tsx"),
  read("../src/components/source-list.tsx"),
  read("../DESIGN.md"),
]);

test("global styles use the documented Ownr design direction", () => {
  assert.match(css, /^\/\* Hallmark · macrostructure: Municipal record desk/);
  assert.match(css, /--blue:\s*#19586b/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /overflow-x:\s*clip/);
  assert.doesNotMatch(css, /transition:\s*all/i);
  assert.doesNotMatch(css, /@keyframes|animation:\s*[^;]+/i);
  const componentStyles = css.replace(/:root\s*\{[^}]*\}/s, "");
  assert.doesNotMatch(componentStyles, /#[0-9a-f]{3,8}/i, "component styles should use root palette tokens only");
});

test("home page clearly identifies NYC as the only live search region", () => {
  assert.match(home, /New York City/);
  assert.match(home, /Yonkers and New Jersey searches are not active yet/);
  assert.doesNotMatch(home, /select[^>]+region|region[^>]+select/i);
});

test("visitor search remains address-led and preserves HPD/DOB condition records", () => {
  assert.match(form, /label htmlFor/);
  assert.match(form, /region: "nyc"/);
  assert.match(search, /SearchForm initialQuery=\{query\} compact/);
  assert.match(search, /HPD housing-code violations/);
  assert.match(search, /HPD housing complaints/);
  assert.match(search, /DOB violations and summonses/);
  assert.match(search, /SourceStatusPanel/);
  assert.match(search, /A complaint is a report/);
  assert.doesNotMatch(search, /Registered owner contacts|Owner portfolio/);
});

test("homepage source directory prioritizes active renter-condition sources", () => {
  assert.match(sourceList, /nyc-hpd-open-data/);
  assert.match(sourceList, /nyc-dob-open-data/);
  assert.match(design, /Complaints and violations are the main event/);
});
