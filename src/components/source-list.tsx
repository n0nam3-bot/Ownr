import { ArrowUpRight } from "lucide-react";
import { sourceCatalog, jurisdictionLabels } from "@/lib/data-sources/catalog";

export function SourceList({ limit = 6 }: { limit?: number }) {
  const homePriority = ["nyc-hpd-open-data", "nyc-dob-open-data", "nyc-hpd-online"];
  const priority = (id: string) => {
    const index = homePriority.indexOf(id);
    return index === -1 ? 999 : index;
  };
  const orderedSources = [...sourceCatalog].sort((a, b) => priority(a.id) - priority(b.id));

  return (
    <div className="source-list">
      {orderedSources.slice(0, limit).map((source) => (
        <a className="source-row" href={source.officialUrl} key={source.id} target="_blank" rel="noreferrer">
          <span className="source-copy">
            <strong>{source.name}</strong>
            <span>{source.scopeLabel ?? jurisdictionLabels[source.jurisdiction]} — {source.category.replaceAll("_", " ")}</span>
          </span>
          <ArrowUpRight size={16} className="source-arrow" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
