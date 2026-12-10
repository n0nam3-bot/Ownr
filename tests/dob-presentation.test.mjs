import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const page = await readFile(new URL("../src/app/search/page.tsx", import.meta.url), "utf8");
const styles = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");

test("DOB complaints and enforcement are presented in two consolidated cards", () => {
  assert.match(page, /title="DOB complaints"/);
  assert.match(page, /title="DOB violations, penalties & summonses"/);
  assert.match(page, /dob-record-card-grid/);
  assert.match(page, /countKnown=\{complaintCountKnown\}/);
  assert.match(page, /countKnown=\{enforcementCountKnown\}/);
  assert.match(styles, /dob-record-card-grid \{[^}]*grid-template-columns: 1fr/s);
});

test("DOB record details are visible inline and not hidden behind original-record toggles", () => {
  assert.match(page, /record\.description && <p className="dob-record-description">\{record\.description\}<\/p>/);
  assert.doesNotMatch(page, /Agency description:/);
  assert.match(page, /DOB response/);
  assert.match(page, /Inspection date/);
  assert.match(page, /formatPublicDate\(value/);
  assert.match(page, /Newest first · all dates MM\/DD\/YYYY/);
  assert.match(page, /<details className="search-disclosures">/);
  assert.match(page, /About these records and sources/);
  assert.match(page, /Live lookups of NYC HPD and DOB records/);
  assert.match(page, /records\.map\(\(record\) =>/);
  assert.doesNotMatch(page, /See original agency record/);
  assert.doesNotMatch(page, /official-record-wording/);
  assert.doesNotMatch(page, /This is a Department of Buildings enforcement record/);
  assert.doesNotMatch(page, /It is separate from an HPD housing-code violation/);
});

test("all DOB records are rendered without a first-ten-only disclosure", () => {
  assert.match(page, /records\.map\(\(record\) =>/);
  assert.match(page, /records=\{complaintRows\}/);
  assert.match(page, /records=\{violationRows\}/);
  const dobSection = page.slice(page.indexOf("function DobAgencyHistory"), page.indexOf("function SourceStatusPanel"));
  assert.doesNotMatch(dobSection, /slice\(0, 10\)/);
  assert.doesNotMatch(dobSection, /View \{.*more DOB/);
});

test("DOB and HPD record dates use the shared public date formatter", () => {
  assert.match(page, /formatPublicDate/);
  assert.match(page, /publicDateTimestamp\(right\.date\) - publicDateTimestamp\(left\.date\)/);
  assert.match(page, /MM\/DD\/YYYY/);
  assert.match(styles, /dob-record-card-grid/);
});
