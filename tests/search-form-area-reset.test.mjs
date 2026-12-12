import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { shouldResetAreaToAutomatic } from "../src/lib/geocoding/address-area-reset.mjs";

const searchForm = await readFile(new URL("../src/components/search-form.tsx", import.meta.url), "utf8");

test("clearing an address resets a manually selected area to automatic", () => {
  assert.equal(shouldResetAreaToAutomatic("40 South Broadway, Yonkers", "", "manual"), true);
  assert.match(searchForm, /shouldResetAreaToAutomatic\(query, value, regionMode\)/);
});

test("typing a replacement address after clearing remains in automatic mode", () => {
  assert.equal(shouldResetAreaToAutomatic("", "25 Journal Square, Jersey City", "auto"), true);
});

test("editing a still-populated address preserves a manually selected area", () => {
  assert.equal(shouldResetAreaToAutomatic("40 South Broadway, Yonkers", "40 South Broadway, NY", "manual"), false);
});

test("editing an autocomplete-selected address retains the existing automatic fallback", () => {
  assert.equal(shouldResetAreaToAutomatic("100 Broadway, Manhattan", "100 Broadway, New York", "suggestion"), true);
});

test("whitespace-only input is treated as a cleared address", () => {
  assert.equal(shouldResetAreaToAutomatic("40 South Broadway, Yonkers", "  ", "manual"), true);
});
