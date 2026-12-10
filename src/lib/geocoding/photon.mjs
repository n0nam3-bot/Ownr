import { boroughFromZip } from "../jurisdictions/nyc/address-normalize.mjs";

const boroughs = [
  { match: ["bronx", "bronx county"], label: "Bronx" },
  { match: ["kings", "kings county", "brooklyn"], label: "Brooklyn" },
  { match: ["new york county", "manhattan"], label: "Manhattan" },
  { match: ["queens", "queens county"], label: "Queens" },
  { match: ["richmond", "richmond county", "staten island"], label: "Staten Island" },
];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalize(value) {
  return clean(value).toLowerCase().replace(/\s+/g, " ").replace(/ county$/, "");
}

function classifyPhotonAddress(properties) {
  const countryCode = clean(properties.countrycode).toUpperCase();
  if (countryCode !== "US") return null;

  const state = normalize(properties.state);
  const city = clean(properties.city);
  const district = clean(properties.district);
  const county = clean(properties.county);
  const locality = clean(properties.locality);
  const postcode = clean(properties.postcode);

  if (state === "new jersey" || state === "nj") {
    return { regionId: "new_jersey", regionLabel: "New Jersey", locality: city || district || county || "New Jersey" };
  }

  if (state !== "new york" && state !== "ny") return null;

  const localityFields = [city, district, county, locality].map(normalize).filter(Boolean);
  if (localityFields.includes("yonkers")) {
    return { regionId: "yonkers", regionLabel: "Yonkers", locality: "Yonkers" };
  }

  // Borough/district data is more specific than the generic postal city.
  // Photon can return city="New York" for every NYC borough.
  const explicitBoroughValues = [district, locality, city].map(normalize).filter((value) => value && value !== "new york" && value !== "new york city");
  for (const borough of boroughs) {
    if (explicitBoroughValues.some((value) => borough.match.includes(value))) {
      return { regionId: "nyc", regionLabel: "New York City", locality: borough.label };
    }
  }

  // County is useful when it is specific (Bronx/Kings/Queens/Richmond/New York County).
  const normalizedCounty = normalize(county);
  if (normalizedCounty === "new york" && /county/i.test(county)) {
    return { regionId: "nyc", regionLabel: "New York City", locality: "Manhattan" };
  }
  for (const borough of boroughs) {
    if (normalizedCounty && borough.match.includes(normalizedCounty)) {
      return { regionId: "nyc", regionLabel: "New York City", locality: borough.label };
    }
  }
  if (normalizedCounty && !["new york", "bronx", "kings", "queens", "richmond"].includes(normalizedCounty)) return null;

  // Postal ZIPs disambiguate a generic "New York, NY" result, including Bronx ZIPs.
  const postalBorough = boroughFromZip(postcode);
  if (postalBorough) {
    const labels = {
      MANHATTAN: "Manhattan",
      BRONX: "Bronx",
      BROOKLYN: "Brooklyn",
      QUEENS: "Queens",
      "STATEN ISLAND": "Staten Island",
    };
    return { regionId: "nyc", regionLabel: "New York City", locality: labels[postalBorough] };
  }

  if (localityFields.some((value) => value === "new york" || value === "new york city")) {
    return { regionId: "nyc", regionLabel: "New York City", locality: "New York City" };
  }

  return null;
}

/** Normalize Photon GeoJSON into supported building-address suggestions only. */
export function normalizePhotonFeatures(features) {
  if (!Array.isArray(features)) return [];

  const suggestions = [];
  const seen = new Set();

  for (const [index, feature] of features.entries()) {
    const properties = feature?.properties ?? {};
    const houseNumber = clean(properties.housenumber);
    const street = clean(properties.street) || clean(properties.name);
    if (!houseNumber || !street) continue;

    const jurisdiction = classifyPhotonAddress(properties);
    if (!jurisdiction) continue;

    const postcode = clean(properties.postcode);
    const stateCode = jurisdiction.regionId === "new_jersey" ? "NJ" : "NY";
    const locality = jurisdiction.locality;
    const label = `${houseNumber} ${street}, ${locality}, ${stateCode}${postcode ? ` ${postcode}` : ""}`;
    const id = `${clean(properties.osm_type) || "address"}-${clean(String(properties.osm_id)) || index}-${jurisdiction.regionId}`;
    const dedupeKey = `${label.toLowerCase()}|${jurisdiction.regionId}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    suggestions.push({
      id,
      label,
      streetAddress: `${houseNumber} ${street}`,
      locality,
      stateCode,
      postcode: postcode || null,
      regionId: jurisdiction.regionId,
      regionLabel: jurisdiction.regionLabel,
    });
  }

  return suggestions.slice(0, 8);
}

/** Infer a jurisdiction for a complete address when a visitor skips suggestions. */
export function inferRegionFromAddress(query) {
  const value = normalize(query);
  if (/\b(yonkers)\b/.test(value)) return "yonkers";
  if (/\b(new jersey|nj)\b/.test(value) || /,\s*nj\b/.test(value)) return "new_jersey";
  if (/\b(brooklyn|manhattan|bronx|queens|staten island|nyc)\b/.test(value)) return "nyc";
  if (/\bnew york,?\s*ny\b/.test(value)) return "nyc";
  return "all";
}

/** Restrict suggestions when the visitor chooses a specific search area. */
export function filterAddressSuggestions(suggestions, region = "all") {
  if (!Array.isArray(suggestions) || region === "all") return Array.isArray(suggestions) ? suggestions : [];
  if (!["nyc", "yonkers", "new_jersey"].includes(region)) return [];
  return suggestions.filter((suggestion) => suggestion?.regionId === region);
}
