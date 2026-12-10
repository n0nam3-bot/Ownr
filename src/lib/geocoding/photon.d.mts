export type AddressRegion = "nyc" | "yonkers" | "new_jersey";
export type AddressSuggestion = {
  id: string;
  label: string;
  streetAddress: string;
  locality: string;
  stateCode: "NY" | "NJ";
  postcode: string | null;
  regionId: AddressRegion;
  regionLabel: string;
};
export function normalizePhotonFeatures(features: unknown[]): AddressSuggestion[];
export function inferRegionFromAddress(query: string): "all" | AddressRegion;
export function filterAddressSuggestions(suggestions: AddressSuggestion[], region?: "all" | AddressRegion): AddressSuggestion[];
