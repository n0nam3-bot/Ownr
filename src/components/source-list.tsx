import { ArrowUpRight, Database, FileSearch, Landmark } from "lucide-react";
import { sourceCatalog, jurisdictionLabels } from "@/lib/data-sources/catalog";

const categoryIcons: Record<string, typeof Database> = {
  housing_records: FileSearch,
  land_records: Landmark,
  parcels_assessment: Database,
  assessment_parcels: Database,
  assessment_tax: Database,
};

export function SourceList({ limit = 6 }: { limit?: number }) {
  const homePriority = ["nyc-hpd-open-data", "nyc-acris", "yonkers-assessment-viewer", "yonkers-building-violations", "njgin-parcels-modiv", "nj-business-records"];
  const priority = (id: string) => { const index = homePriority.indexOf(id); return index === -1 ? 999 : index; };
  const orderedSources = [...sourceCatalog].sort((a, b) => priority(a.id) - priority(b.id));
  return (
    <div className="source-list">
      {orderedSources.slice(0, limit).map((source) => {
        const Icon = categoryIcons[source.category] ?? Database;
        return (
          <a className="source-row" href={source.officialUrl} key={source.id} target="_blank" rel="noreferrer">
            <span className="source-icon"><Icon size={18} strokeWidth={1.8} /></span>
            <span className="source-copy">
              <strong>{source.name}</strong>
              <span>{source.scopeLabel ?? jurisdictionLabels[source.jurisdiction]} · {source.category.replaceAll("_", " ")}</span>
            </span>
            <ArrowUpRight size={16} className="source-arrow" />
          </a>
        );
      })}
    </div>
  );
}
