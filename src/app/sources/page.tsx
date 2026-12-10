import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { sourceCatalog, jurisdictionLabels, type JurisdictionId } from "@/lib/data-sources/catalog";

export default async function SourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  const params = await searchParams;
  const selected = params.region as JurisdictionId | undefined;
  const sources = selected && ["nyc", "yonkers", "new_jersey"].includes(selected)
    ? sourceCatalog.filter((source) => source.jurisdiction === selected || source.appliesTo?.includes(selected))
    : sourceCatalog;
  const groups = ["nyc", "yonkers", "new_jersey"] as const;

  return (
    <>
      <SiteHeader />
      <main className="subpage-main">
        <div className="page-shell subpage-shell">
          <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to Ownr</Link>
          <div className="sources-page-heading">
            <span className="section-kicker">TRANSPARENCY & PROVENANCE</span>
            <h1>Know where the<br /><em>information comes from.</em></h1>
            <p>Ownr is being built around official public records. This catalog documents the sources, access methods, refresh information, and known limitations before any dataset is presented as integrated.</p>
          </div>
          <div className="source-filter-row">
            <Link href="/sources" className={!selected ? "filter-chip active" : "filter-chip"}>All regions</Link>
            {groups.map((id) => <Link key={id} href={`/sources?region=${id}`} className={selected === id ? "filter-chip active" : "filter-chip"}>{jurisdictionLabels[id]}</Link>)}
          </div>
          <div className="source-catalog-list">
            {sources.map((source) => (
              <article className="catalog-source" key={source.id}>
                <div className="catalog-source-main">
                  <div className="catalog-source-top"><span className="catalog-region">{source.scopeLabel ?? jurisdictionLabels[source.jurisdiction]}</span><span className="catalog-status">{source.integrationStatus.replaceAll("_", " ").toUpperCase()}</span></div>
                  <h2>{source.name}</h2>
                  <p>{source.coverage}</p>
                  <div className="catalog-meta"><strong>Access</strong><span>{source.access.replaceAll("_", " ")}</span><strong>Refresh</strong><span>{source.refreshCadence}</span></div>
                  {source.limitations.length > 0 && <div className="catalog-limitations"><strong>Known limitations</strong><ul>{source.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul></div>}
                </div>
                <a className="catalog-source-link" href={source.officialUrl} target="_blank" rel="noreferrer">Official source <ExternalLink size={15} /></a>
              </article>
            ))}
          </div>
          <div className="catalog-footnote">Catalog status describes integration progress, not legal or data completeness. A source may support a live read-only lookup without bulk ingestion or persistence; review each source’s coverage and limitations before relying on it.</div>
        </div>
      </main>
    </>
  );
}
