export type ParsedNycAddress = {
  originalQuery: string;
  houseNumber: string;
  streetName: string;
  streetVariants: string[];
  borough: string | null;
  zip: string | null;
};

export function parseNycAddress(input: string): ParsedNycAddress | null;
export function normalizeBorough(value: string | number | null | undefined): string | null;

export function boroughFromZip(zip: string | null | undefined): string | null;
