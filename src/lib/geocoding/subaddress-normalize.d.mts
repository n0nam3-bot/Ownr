export type BuildingAddressNormalization = {
  original: string;
  buildingAddress: string;
  subaddressRemoved: boolean;
};

export function stripSubaddressDetails(value: string): string;
export function hasSubaddressDetails(value: string): boolean;
export function normalizeBuildingAddress(value: string): BuildingAddressNormalization;
