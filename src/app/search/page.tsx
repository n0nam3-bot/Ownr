import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Search, ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { CONNECTORS_NOT_READY_MESSAGE } from "@/lib/search/contract";
import { jurisdictions } from "@/lib/jurisdictions/registry";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; region?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const region = params.region ?? "all";
  const regionLabel = region === "all"
    ? "All areas"
    : jurisdictions.find((item) => item.id === region)?.name ?? "Selected area";

  return (
    <>
      <SiteHeader />
      <main className="subpage-main">
        <div className="page-shell subpage-shell">
          <Link href="/#search" className="back-link"><ArrowLeft size={15} /> Back to Ownr</Link>
          <div className="search-results-head">
            <span className="section-kicker">PROPERTY & OWNER LOOKUP</span>
            <h1>Search <em>Ownr.</em></h1>
            <div className="query-summary"><Search size={17} /><strong>{query || "No search entered"}</strong><span>{regionLabel}</span></div>
          </div>
          <section className="not-ready-panel" aria-live="polite">
            <div className="not-ready-icon"><ShieldAlert size={25} /></div>
            <span className="section-kicker">CONNECTORS IN DEVELOPMENT</span>
            <h2>Public-record search is not live yet.</h2>
            <p>{CONNECTORS_NOT_READY_MESSAGE}</p>
            <div className="not-ready-actions">
              <Link href="/sources" className="solid-link">Browse official sources <ArrowUpRight size={15} /></Link>
              <Link href="/" className="text-link">Return home</Link>
            </div>
          </section>
          <p className="subpage-disclaimer">Ownr will not return invented or sample property records. Results will appear only after the relevant source connectors have been implemented, tested, and given a verified data refresh status.</p>
        </div>
      </main>
    </>
  );
}
