/**
 * Exact municipality resolver for the New Jersey manual-source registry.
 * It deliberately uses the NJGIN parcel municipality field rather than
 * fuzzy address matching or a city name parsed from an unverified query.
 */
export function normalizeNjMunicipalityName(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .trim()
    .toUpperCase()
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^(?:CITY|TOWN|BOROUGH|BORO|TOWNSHIP|TWP) OF\s+/, "")
    .replace(/\s+(?:TOWN|BOROUGH|BORO|TOWNSHIP|TWP)$/, "")
    .trim();
}

export function resolveNjMunicipalitySources(properties, municipalities) {
  if (!Array.isArray(properties) || !Array.isArray(municipalities)) return [];

  const matchedNames = new Set(
    properties
      .map((property) => normalizeNjMunicipalityName(property?.municipality))
      .filter(Boolean),
  );

  if (!matchedNames.size) return [];

  return municipalities.filter((municipality) => {
    const names = [municipality?.name, ...(Array.isArray(municipality?.aliases) ? municipality.aliases : [])];
    return names.some((name) => {
      const normalized = normalizeNjMunicipalityName(name);
      return normalized.length > 0 && matchedNames.has(normalized);
    });
  });
}
