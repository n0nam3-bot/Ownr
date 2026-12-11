import catalog from "../../../data/sources/catalog.json";
import newJerseyCatalog from "../../../data/sources/new-jersey.json";

export type JurisdictionId = "nyc" | "yonkers" | "new_jersey";

export type SourceRecord = {
  id: string;
  jurisdiction: JurisdictionId;
  appliesTo?: JurisdictionId[];
  scopeLabel?: string;
  name: string;
  category: string;
  officialUrl: string;
  access: string;
  refreshCadence: string;
  coverage: string;
  limitations: string[];
  integrationStatus: "catalogued" | "in_progress" | "connected" | "blocked";
};

const existingSources = (catalog as SourceRecord[]).map((source) =>
  source.id === "njgin-parcels-modiv"
    ? { ...source, integrationStatus: "in_progress" as const }
    : source,
);

export const sourceCatalog: SourceRecord[] = [
  ...existingSources,
  ...(newJerseyCatalog as SourceRecord[]),
];

export const jurisdictionLabels: Record<JurisdictionId, string> = {
  nyc: "New York City",
  yonkers: "Yonkers",
  new_jersey: "New Jersey",
};

export function getSourcesForJurisdiction(jurisdiction: JurisdictionId) {
  return sourceCatalog.filter((source) => source.jurisdiction === jurisdiction || source.appliesTo?.includes(jurisdiction));
}
