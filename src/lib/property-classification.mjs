/**
 * Human-readable labels for official assessment/property-use codes.
 * These describe an assessed parcel or tax lot, not live occupancy, business
 * tenants, condition, safety, or ownership.
 */
const NJ_PROPERTY_CLASSES = new Map([
  ["1", "Vacant land"],
  ["2", "Residential property"],
  ["3A", "Regular farmland"],
  ["3B", "Qualified farmland"],
  ["4A", "Commercial property"],
  ["4B", "Industrial property"],
  ["4C", "Apartment property"],
  ["5A", "Class I railroad property"],
  ["5B", "Class II railroad property"],
  ["6A", "Telephone-company personal property"],
  ["6B", "Petroleum-refinery machinery or equipment"],
  ["15A", "Public school property"],
  ["15B", "Other school property"],
  ["15C", "Public property"],
  ["15D", "Church or charitable property"],
  ["15E", "Cemetery or graveyard property"],
  ["15F", "Other exempt property"],
]);

const NYS_PROPERTY_CLASSES = new Map([
  ["210", "One-family year-round residence"],
  ["215", "One-family residence with accessory apartment"],
  ["220", "Two-family year-round residence"],
  ["230", "Three-family year-round residence"],
  ["240", "Rural residence with acreage"],
  ["250", "Estate residence"],
  ["260", "Seasonal residence"],
  ["270", "Manufactured home"],
  ["271", "Multiple manufactured homes"],
  ["280", "Residential multi-purpose / multi-structure property"],
  ["281", "Multiple residences on one parcel"],
  ["283", "Residence with incidental commercial use"],
  ["311", "Residential vacant land"],
  ["331", "Commercial vacant land"],
  ["341", "Industrial vacant land"],
  ["351", "Residential shell building site"],
  ["352", "Commercial shell building site"],
  ["411", "Apartments"],
  ["414", "Hotel"],
  ["415", "Motel"],
  ["416", "Manufactured-home park"],
  ["417", "Camps, cottages or bungalows"],
  ["418", "Boarding or rooming house / lodging"],
  ["421", "Restaurant"],
  ["422", "Diner or luncheonette"],
  ["423", "Snack bar or drive-in"],
  ["424", "Nightclub"],
  ["425", "Bar"],
  ["426", "Fast-food restaurant"],
  ["431", "Motor-vehicle dealer"],
  ["432", "Service or gas station"],
  ["433", "Auto-body or tire shop"],
  ["434", "Automatic car wash"],
  ["437", "Parking garage"],
  ["438", "Commercial parking lot"],
  ["442", "Self-storage facility"],
  ["451", "Regional shopping center"],
  ["452", "Neighborhood shopping center"],
  ["453", "Large retail outlet"],
  ["454", "Large retail food store"],
  ["456", "Medium retail outlet"],
  ["457", "Small retail outlet"],
  ["461", "Bank"],
  ["464", "Office building"],
  ["465", "Professional building"],
  ["471", "Funeral home"],
  ["472", "Veterinary clinic or kennel"],
  ["481", "Downtown mixed-use row building (attached)"],
  ["482", "Downtown mixed-use row building (detached)"],
  ["483", "Converted residence with commercial use"],
  ["484", "Small flexible-use commercial structure"],
  ["485", "Multi-occupant small commercial structure"],
  ["486", "Minimart"],
]);

const NYC_PLUTO_LAND_USES = new Map([
  ["01", "One- and two-family buildings"],
  ["02", "Multi-family walk-up buildings"],
  ["03", "Multi-family elevator buildings"],
  ["04", "Mixed residential and commercial buildings"],
  ["05", "Commercial and office buildings"],
  ["06", "Industrial and manufacturing buildings"],
  ["07", "Transportation and utility properties"],
  ["08", "Public facilities and institutions"],
  ["09", "Open space and outdoor recreation"],
  ["10", "Parking facilities"],
  ["11", "Vacant land"],
]);

function normalizeCode(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().toUpperCase();
}

export function describeNjPropertyClass(value) {
  const code = normalizeCode(value);
  return NJ_PROPERTY_CLASSES.get(code) ?? null;
}

/** NYS assessment classes are assigned by local assessors; unknown codes stay unknown. */
export function describeNysPropertyClass(value) {
  const code = normalizeCode(value);
  if (NYS_PROPERTY_CLASSES.has(code)) return NYS_PROPERTY_CLASSES.get(code);
  if (/^2\d\d$/.test(code)) return "Residential-category property (specific class not mapped)";
  if (/^4\d\d$/.test(code)) return "Commercial-category property (specific class not mapped)";
  return null;
}

export function describeNycPlutoLandUse(value) {
  const code = normalizeCode(value).padStart(2, "0");
  return NYC_PLUTO_LAND_USES.get(code) ?? null;
}
