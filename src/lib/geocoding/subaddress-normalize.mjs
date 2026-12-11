/**
 * Shared building-address normalization for every supported jurisdiction.
 *
 * Public-record sources in Ownr generally identify a building or tax parcel,
 * not an individual apartment, suite, or floor. Strip only an explicit
 * subaddress marker and its value; preserve the street, locality, state, and
 * ZIP text that follows it.
 */
const UNIT_MARKER = /\b(?:APARTMENT|APT|UNIT|SUITE|STE|ROOM|RM)\b\.?\s*(?:(?:NO\.?|NUMBER)\s*)?(?:#\s*)?[A-Z0-9]+(?:[-/][A-Z0-9]+)?\b/gi;
const FLOOR_MARKER = /\b(?:FLOOR|FL|LEVEL|LVL)\b\.?\s*(?:(?:NO\.?|NUMBER)\s*)?(?:#\s*)?\d{1,3}[A-Z]?\b/gi;
const ORDINAL_FLOOR = /\b(?:\d{1,2}(?:ST|ND|RD|TH)|FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH)\s+(?:FLOOR|FL|LEVEL)\b/gi;
const NAMED_FLOOR = /\b(?:GROUND|BASEMENT|LOWER|UPPER|MEZZANINE)\s+(?:FLOOR|LEVEL)\b/gi;
const HASH_UNIT = /(?:^|[\s,])#\s*[A-Z0-9]+(?:[-/][A-Z0-9]+)?\b/gi;

function cleanSeparators(value) {
  return value
    .replace(/\(\s*\)/g, " ")
    .replace(/\[\s*\]/g, " ")
    .replace(/\s*,\s*,+/g, ", ")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/^\s*[,;]\s*|\s*[,;]\s*$/g, "")
    .trim();
}

/** Return an address suitable for building-level geocoding and record search. */
export function stripSubaddressDetails(value) {
  if (typeof value !== "string") return "";
  let result = value.trim().replace(/\s+/g, " ");
  if (!result) return "";
  result = result
    .replace(UNIT_MARKER, " ")
    .replace(FLOOR_MARKER, " ")
    .replace(ORDINAL_FLOOR, " ")
    .replace(NAMED_FLOOR, " ")
    .replace(HASH_UNIT, " ");
  return cleanSeparators(result);
}

/** True when an explicit unit, apartment, suite, room, or floor was removed. */
export function hasSubaddressDetails(value) {
  if (typeof value !== "string") return false;
  const original = value.trim().replace(/\s+/g, " ");
  return stripSubaddressDetails(original).toLowerCase() !== original.toLowerCase();
}

/** Keep both forms available for UI messaging and diagnostics. */
export function normalizeBuildingAddress(value) {
  const original = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  const buildingAddress = stripSubaddressDetails(original);
  return {
    original,
    buildingAddress,
    subaddressRemoved: Boolean(original) && buildingAddress.toLowerCase() !== original.toLowerCase(),
  };
}
