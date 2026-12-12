export type AddressRegionMode = "auto" | "manual" | "suggestion";

export function shouldResetAreaToAutomatic(
  previousQuery: string,
  nextQuery: string,
  regionMode: AddressRegionMode,
): boolean;
