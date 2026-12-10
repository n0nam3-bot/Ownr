const BOROUGHS = new Map([
  ["MANHATTAN", "MANHATTAN"],
  ["NEW YORK", "MANHATTAN"],
  ["BRONX", "BRONX"],
  ["THE BRONX", "BRONX"],
  ["BROOKLYN", "BROOKLYN"],
  ["KINGS COUNTY", "BROOKLYN"],
  ["QUEENS", "QUEENS"],
  ["QUEENS COUNTY", "QUEENS"],
  ["STATEN ISLAND", "STATEN ISLAND"],
  ["RICHMOND", "STATEN ISLAND"],
  ["RICHMOND COUNTY", "STATEN ISLAND"],
]);

const STREET_SUFFIXES = new Map([
  ["STREET", "ST"], ["ST", "STREET"],
  ["AVENUE", "AVE"], ["AVE", "AVENUE"],
  ["BOULEVARD", "BLVD"], ["BLVD", "BOULEVARD"],
  ["ROAD", "RD"], ["RD", "ROAD"],
  ["PLACE", "PL"], ["PL", "PLACE"],
  ["DRIVE", "DR"], ["DR", "DRIVE"],
  ["LANE", "LN"], ["LN", "LANE"],
  ["COURT", "CT"], ["CT", "COURT"],
  ["PARKWAY", "PKWY"], ["PKWY", "PARKWAY"],
  ["HIGHWAY", "HWY"], ["HWY", "HIGHWAY"],
]);

function cleanStreet(value) {
  return value
    .toUpperCase()
    .replace(/[.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeStreetVariants(value) {
  const street = cleanStreet(value);
  const variants = [street];
  const words = street.split(" ");
  const suffix = words.at(-1);
  const alternative = STREET_SUFFIXES.get(suffix);
  if (alternative) variants.push([...words.slice(0, -1), alternative].join(" "));
  return [...new Set(variants.filter(Boolean))];
}

/** Parse a street-address query into a conservative NYC HPD lookup. */
export function parseNycAddress(input) {
  if (typeof input !== "string") return null;
  const query = input.trim().replace(/\s+/g, " ");
  if (query.length < 5 || query.length > 220) return null;

  const parts = query.split(",").map((part) => part.trim()).filter(Boolean);
  let addressPart = parts[0] ?? query;
  const locationPart = parts.slice(1).join(" ").toUpperCase();

  let borough = null;
  for (const [label, canonical] of BOROUGHS) {
    if (new RegExp(`(?:^|\\b)${label.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}(?:$|\\b)`, "i").test(locationPart)) {
      borough = canonical;
      break;
    }
  }

  const zipMatch = query.match(/\b(\d{5})(?:-\d{4})?\b/);
  const zip = zipMatch?.[1] ?? null;
  if (parts.length === 1) {
    if (zip) addressPart = addressPart.replace(new RegExp(`\\s+${zip}(?:-\\d{4})?$`), "").trim();
    addressPart = addressPart.replace(/\s+(?:NY|NEW YORK)$/i, "").trim();
    if (!borough) {
      const boroughSuffix = /\s+(MANHATTAN|NEW YORK|BRONX|THE BRONX|BROOKLYN|KINGS COUNTY|QUEENS|QUEENS COUNTY|STATEN ISLAND|RICHMOND(?: COUNTY)?)$/i;
      const match = addressPart.match(boroughSuffix);
      if (match) {
        borough = BOROUGHS.get(match[1].toUpperCase()) ?? null;
        addressPart = addressPart.slice(0, match.index).trim();
      }
    }
  }

  // Unit details are not part of the HPD building-address key.
  addressPart = addressPart.replace(/\s+(?:APT|APARTMENT|UNIT|STE|SUITE|#)\s*[A-Z0-9-]+.*$/i, "").trim();
  const tokens = addressPart.split(" ");
  if (tokens.length < 2) return null;

  let houseNumber = tokens.shift() ?? "";
  // HPD sometimes carries location qualifiers in the house-number field (e.g. "22 FRONT").
  if (["FRONT", "REAR", "UPPER", "LOWER", "SIDE"].includes((tokens[0] ?? "").toUpperCase())) {
    houseNumber = `${houseNumber} ${tokens.shift()}`;
  }

  if (!/^[0-9][A-Z0-9/-]*(?: (?:FRONT|REAR|UPPER|LOWER|SIDE))?$/i.test(houseNumber)) return null;
  const streetName = cleanStreet(tokens.join(" "));
  if (streetName.length < 2 || !/[A-Z]/.test(streetName)) return null;

  return {
    originalQuery: query,
    houseNumber: houseNumber.toUpperCase(),
    streetName,
    streetVariants: normalizeStreetVariants(streetName),
    borough,
    zip,
  };
}

export function normalizeBorough(value) {
  if (value == null) return null;
  const normalized = String(value).trim().toUpperCase();
  return BOROUGHS.get(normalized) ?? normalized;
}
