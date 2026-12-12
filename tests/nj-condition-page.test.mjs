import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const page = await readFile(new URL("../src/app/new-jersey-search/page.tsx", import.meta.url), "utf8");

test("NJ result page links official Housing, Fire Safety and Elevator Safety sources", () => {
  assert.match(page, /serviceportal\.dca\.nj\.gov\/ultra-bhi-home/);
  assert.match(page, /firesolutions\.dca\.nj\.gov\/ultra-fire-home/);
  assert.match(page, /nj\.gov\/dca\/codes\/offices\/elevatorsafety\.shtml/);
  assert.match(page, /serviceportal\.dca\.nj\.gov\/ultra-home/);
});

test("NJ result page provides a parcel-populated OPRA request but does not submit it", () => {
  assert.match(page, /buildNjOpraRequestTemplate\(result\)/);
  assert.match(page, /id="nj-opra-request-draft"/);
  assert.match(page, /defaultValue=\{opraDraft\}/);
  assert.match(page, /does not send or file a request/i);
});

test("manual sources are not presented as automated query results", () => {
  assert.match(page, /not automatically searched by Ownr yet/i);
  assert.match(page, /do not contribute records to the source status\/count display/i);
  assert.match(page, /<SourceState result=\{result\} \/>/);
});
