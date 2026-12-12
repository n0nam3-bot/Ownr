export type NjMunicipalProperty = {
  municipality?: string | null;
};

export type NjMunicipalityRegistryEntry = {
  id: string;
  name: string;
  aliases?: readonly string[];
  [key: string]: unknown;
};

export function normalizeNjMunicipalityName(value: unknown): string;

export function resolveNjMunicipalitySources<T extends NjMunicipalityRegistryEntry>(
  properties: readonly NjMunicipalProperty[] | null | undefined,
  municipalities: readonly T[] | null | undefined,
): T[];
