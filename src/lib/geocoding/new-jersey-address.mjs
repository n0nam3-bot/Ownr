const UNIT_MARKER = /\b(?:APARTMENT|APT|UNIT|SUITE|STE|FLOOR|FL)\b\.?\s*(?:#\s*)?(?:NO\.?\s*)?[A-Z0-9]+(?:[-/][A-Z0-9]+)?\b/gi;
const ORDINAL_FLOOR = /\b\d{1,2}(?:ST|ND|RD|TH)\s+(?:FLOOR|FL)\b/gi;
const HASH_UNIT = /(?:^|[\s,])#\s*[A-Z0-9]+(?:[-/][A-Z0-9]+)?\b/gi;
const STREET_SUFFIXES = new Map([
  ["avenue", "ave"], ["ave", "ave"], ["street", "st"], ["st", "st"],
  ["road", "rd"], ["rd", "rd"], ["boulevard", "blvd"], ["blvd", "blvd"],
  ["drive", "dr"], ["dr", "dr"], ["place", "pl"], ["pl", "pl"],
  ["lane", "ln"], ["ln", "ln"], ["court", "ct"], ["ct", "ct"],
  ["parkway", "pkwy"], ["pkwy", "pkwy"], ["highway", "hwy"], ["hwy", "hwy"],
]);

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeWords(value) {
  return clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeStreet(value) {
  const tokens = normalizeWords(value).split(" ").filter(Boolean);
  if (tokens.length > 1) {
    const final = tokens[tokens.length - 1];
    tokens[tokens.length - 1] = STREET_SUFFIXES.get(final) ?? final;
  }
  return tokens.join(" ");
}

/**
 * Remove a renter-entered apartment, unit, suite, or floor suffix so parcel
 * matching targets the parent building. Text after the unit marker is kept,
 * because mobile autofill may place the municipality after the unit.
 */
export function stripNewJerseyUnitDetails(value) {
  if (typeof value !== "string") return "";
  let result = value.trim().replace(/\s+/g, " ");
  result = result
    .replace(UNIT_MARKER, " ")
    .replace(ORDINAL_FLOOR, " ")
    .replace(HASH_UNIT, " ")
    .replace(/\s*,\s*,+/g, ", ")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/^\s*,\s*|\s*,\s*$/g, "")
    .trim();
  return result;
}

export function hasNewJerseyUnitDetails(value) {
  if (typeof value !== "string") return false;
  const normalized = value.trim().replace(/\s+/g, " ");
  return stripNewJerseyUnitDetails(normalized).toLowerCase() !== normalized.toLowerCase();
}

export function matchesNewJerseyAddressSuggestion(suggestion, query) {
  if (suggestion?.regionId !== "new_jersey" || typeof query !== "string") return false;
  const parentQuery = stripNewJerseyUnitDetails(query);
  const tokens = (value) => normalizeWords(value).split(" ").filter(Boolean).map((token) => STREET_SUFFIXES.get(token) ?? token).join(" ");
  const normalizedQuery = tokens(parentQuery);
  const normalizedStreet = tokens(suggestion.streetAddress);
  const normalizedLocality = normalizeWords(suggestion.locality);
  if (!normalizedQuery.startsWith(normalizedStreet)) return false;
  if (!normalizedQuery.includes(normalizedLocality)) return false;
  if (/\b(?:bronx|brooklyn|manhattan|queens|staten island|yonkers|nyc|new york)\b/i.test(parentQuery) && !/\b(?:nj|new jersey)\b/i.test(parentQuery)) return false;
  return true;
}

/**
 * Convert NJ_Geocode Suggest results into Ownr's shared suggestion contract.
 * For automatic-area searches, require the typed locality or an explicit NJ
 * state marker to prevent an unrelated NJ match from hijacking an NYC search.
 */
export function normalizeNewJerseyGeocoderSuggestions(rawSuggestions, query, options = {}) {
  if (!Array.isArray(rawSuggestions)) return [];
  const parentQuery = stripNewJerseyUnitDetails(query);
  const normalizedQuery = normalizeWords(parentQuery);
  const explicitNj = /\b(?:nj|new jersey)\b/i.test(parentQuery);
  const explicitNycOrYonkers = /\b(?:bronx|brooklyn|manhattan|queens|staten island|yonkers|nyc|new york)\b/i.test(parentQuery);
  if (explicitNycOrYonkers && !explicitNj) return [];
  const requireLocalityInQuery = options.requireLocalityInQuery === true && !explicitNj;
  const suggestions = [];
  const seen = new Set();

  for (const [index, raw] of rawSuggestions.entries()) {
    if (raw?.isCollection === true) continue;
    const text = clean(raw?.text);
    if (!text) continue;
    const parts = text.split(",").map((part) => part.trim()).filter(Boolean);
    if (parts.length < 2) continue;

    const streetAddress = parts[0];
    const localityPart = parts[1];
    const locality = localityPart
      .replace(/\b(?:NEW JERSEY|NJ)\b/ig, " ")
      .replace(/\b\d{5}(?:-\d{4})?\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const postcode = (text.match(/\b(\d{5})(?:-\d{4})?\b/) ?? [])[1] ?? null;
    if (!/^\d+[A-Z]?(?:-\d+[A-Z]?)?\s+\S+/i.test(streetAddress) || locality.length < 2) continue;

    const normalizedStreet = normalizeStreet(streetAddress);
    if (!normalizedStreet || !normalizedQuery.startsWith(normalizedStreet)) continue;
    const normalizedLocality = normalizeWords(locality);
    if (requireLocalityInQuery && !normalizedQuery.includes(normalizedLocality)) continue;

    const titleCase = (value) => value.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_match, prefix, letter) => `${prefix}${letter.toUpperCase()}`);
    const formattedStreet = titleCase(streetAddress);
    const formattedLocality = titleCase(locality);
    const label = `${formattedStreet}, ${formattedLocality}, NJ${postcode ? ` ${postcode}` : ""}`;
    const id = `nj-geocode-${clean(raw?.magicKey) || `${index}-${normalizeWords(label).replace(/ /g, "-")}`}`;
    const dedupeKey = label.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    suggestions.push({
      id,
      label,
      streetAddress: formattedStreet,
      locality: formattedLocality,
      stateCode: "NJ",
      postcode,
      regionId: "new_jersey",
      regionLabel: "New Jersey",
    });
  }
  return suggestions.slice(0, 8);
}
