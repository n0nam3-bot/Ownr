import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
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
            <p className="plain-label">Data and source notes</p>
            <h1>Start with the original record.</h1>
            <p>Ownr is built around official public records. This catalog documents the source agency, coverage, access method, update schedule, and known limitations. A source listed here is not necessarily connected to live search.</p>
          </div>
          <nav className="source-filter-row" aria-label="Filter sources by region">
            <Link href="/sources" className={!selected ? "filter-chip active" : "filter-chip"}>All regions</Link>
            {groups.map((id) => <Link key={id} href={`/sources?region=${id}`} className={selected === id ? "filter-chip active" : "filter-chip"}>{jurisdictionLabels[id]}</Link>)}
          </nav>
          <div className="source-catalog-list">
            {sources.map((source) => (
              <article className="catalog-source" key={source.id}>
                <div className="catalog-source-main">
                  <div className="catalog-source-top"><span className="catalog-region">{source.scopeLabel ?? jurisdictionLabels[source.jurisdiction]}</span><span className="catalog-status">{source.integrationStatus.replaceAll("_", " ")}</span></div>
                  <h2>{source.name}</h2>
                  <p>{source.coverage}</p>
                  <dl className="catalog-meta">
                    <div><dt>Access</dt><dd>{source.access.replaceAll("_", " ")}</dd></div>
                    <div><dt>Update schedule</dt><dd>{source.refreshCadence}</dd></div>
                  </dl>
                  {source.limitations.length > 0 && <div className="catalog-limitations"><strong>Known limitations</strong><ul>{source.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul></div>}
                </div>
                <a className="catalog-source-link" href={source.officialUrl} target="_blank" rel="noreferrer">Open official source <ExternalLink size={14} /></a>
              </article>
            ))}
          </div>
          <p className="catalog-footnote">Catalog status describes integration progress, not legal or data completeness. A source may support a live read-only lookup without bulk ingestion or persistence; review its coverage and limitations before relying on it.</p>
        </div>
      </main>
    </>
  );
}
