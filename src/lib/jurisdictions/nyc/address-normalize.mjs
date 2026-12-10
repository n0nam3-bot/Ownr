const BOROUGHS = new Map([
  // HPD publishes borough IDs/codes as text in some datasets.
  ["1", "MANHATTAN"], ["2", "BRONX"], ["3", "BROOKLYN"], ["4", "QUEENS"], ["5", "STATEN ISLAND"],
  ["MANHATTAN", "MANHATTAN"],
  ["NEW YORK COUNTY", "MANHATTAN"],
  ["BRONX", "BRONX"],
  ["THE BRONX", "BRONX"],
  ["BRONX COUNTY", "BRONX"],
  ["BROOKLYN", "BROOKLYN"],
  ["KINGS", "BROOKLYN"],
  ["KINGS COUNTY", "BROOKLYN"],
  ["QUEENS", "QUEENS"],
  ["QUEENS COUNTY", "QUEENS"],
  ["STATEN ISLAND", "STATEN ISLAND"],
  ["RICHMOND", "STATEN ISLAND"],
  ["RICHMOND COUNTY", "STATEN ISLAND"],
]);

// ZIP prefixes are used only when an address query does not name a borough.
// This prevents the generic postal locality "New York, NY" from being
// incorrectly interpreted as Manhattan for Bronx/Brooklyn/Queens addresses.
const ZIP_BOROUGH_PREFIXES = new Map([
  ["100", "MANHATTAN"], ["101", "MANHATTAN"], ["102", "MANHATTAN"],
  ["103", "STATEN ISLAND"],
  ["104", "BRONX"],
  ["111", "QUEENS"], ["113", "QUEENS"], ["114", "QUEENS"], ["116", "QUEENS"],
  ["112", "BROOKLYN"],
]);

// Queens shares the 110 prefix with Nassau County, so only the two Queens ZIPs
// in that prefix are accepted. Never assign all 110xx ZIPs to Queens.
const ZIP_BOROUGH_EXCEPTIONS = new Map([
  ["11004", "QUEENS"], ["11005", "QUEENS"],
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

const BOROUGH_QUERY_ALIASES = new Map([
  ["MANHATTAN", "MANHATTAN"], ["MANHATTAN COUNTY", "MANHATTAN"], ["NEW YORK COUNTY", "MANHATTAN"],
  ["BRONX", "BRONX"], ["THE BRONX", "BRONX"], ["BRONX COUNTY", "BRONX"],
  ["BROOKLYN", "BROOKLYN"], ["KINGS", "BROOKLYN"], ["KINGS COUNTY", "BROOKLYN"],
  ["QUEENS", "QUEENS"], ["QUEENS COUNTY", "QUEENS"],
  ["STATEN ISLAND", "STATEN ISLAND"], ["RICHMOND", "STATEN ISLAND"], ["RICHMOND COUNTY", "STATEN ISLAND"],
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

export function boroughFromZip(value) {
  if (value == null) return null;
  const zip = String(value).trim().match(/^\d{5}/)?.[0];
  if (!zip) return null;
  return ZIP_BOROUGH_EXCEPTIONS.get(zip) ?? ZIP_BOROUGH_PREFIXES.get(zip.slice(0, 3)) ?? null;
}

/** Parse a street-address query into a conservative NYC HPD lookup. */
export function parseNycAddress(input) {
  if (typeof input !== "string") return null;
  const query = input.trim().replace(/\s+/g, " ");
  if (query.length < 5 || query.length > 220) return null;

  const parts = query.split(",").map((part) => part.trim()).filter(Boolean);
  let addressPart = parts[0] ?? query;
  const locationPart = parts.slice(1).join(" ").toUpperCase();
  const zipMatch = query.match(/\b(\d{5})(?:-\d{4})?\b/);
  const zip = zipMatch?.[1] ?? null;

  let borough = null;
  for (const [label, canonical] of BOROUGH_QUERY_ALIASES) {
    if (new RegExp(`(?:^|\\b)${label.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}(?:$|\\b)`, "i").test(locationPart)) {
      borough = canonical;
      break;
    }
  }
  // ZIP is a better fallback than the generic postal city name "New York".
  if (!borough) borough = boroughFromZip(zip);

  if (parts.length === 1) {
    if (zip) addressPart = addressPart.replace(new RegExp(`\\s+${zip}(?:-\\d{4})?$`), "").trim();
    addressPart = addressPart.replace(/\s+(?:NY|NEW YORK)$/i, "").trim();
    // A one-line address may include the generic postal city as well as NY.
    // Strip that city suffix even when the ZIP already identified the borough.
    addressPart = addressPart.replace(/\s+NEW YORK$/i, "").trim();
    if (!borough) {
      const boroughSuffix = /\s+(MANHATTAN(?: COUNTY)?|NEW YORK COUNTY|BRONX|THE BRONX|BRONX COUNTY|BROOKLYN|KINGS(?: COUNTY)?|QUEENS(?: COUNTY)?|STATEN ISLAND|RICHMOND(?: COUNTY)?|NEW YORK)$/i;
      const match = addressPart.match(boroughSuffix);
      if (match) {
        borough = BOROUGH_QUERY_ALIASES.get(match[1].toUpperCase()) ?? boroughFromZip(zip);
        addressPart = addressPart.slice(0, match.index).trim();
      }
    }
  }

  // Unit details are not part of the HPD building-address key.
  addressPart = addressPart.replace(/\s+(?:APT|APARTMENT|UNIT|STE|SUITE|#)\s*[A-Z0-9-]+.*$/i, "").trim();
  const tokens = addressPart.split(" ");
  if (tokens.length < 2) return null;

  let houseNumber = tokens.shift() ?? "";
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
  // "New York" is a generic postal city used across NYC, not a borough.
  if (normalized === "NEW YORK" || normalized === "NEW YORK CITY") return null;
  return BOROUGHS.get(normalized) ?? normalized;
}
