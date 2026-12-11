import type { AddressSuggestion } from "./photon.mjs";

export function stripNewJerseyUnitDetails(value: string): string;
export function hasNewJerseyUnitDetails(value: string): boolean;
export function normalizeNewJerseyGeocoderSuggestions(
  rawSuggestions: unknown[],
  query: string,
  options?: { requireLocalityInQuery?: boolean },
): AddressSuggestion[];
export function matchesNewJerseyAddressSuggestion(suggestion: AddressSuggestion, query: string): boolean;
