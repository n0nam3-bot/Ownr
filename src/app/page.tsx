import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SearchForm } from "@/components/search-form";
import { SourceList } from "@/components/source-list";

const recordTypes = [
  {
    source: "HPD",
    title: "Housing-code violations",
    detail: "Agency-issued violations with the published class, status, inspection date, and rent-impairing flag when supplied.",
  },
  {
    source: "HPD",
    title: "Housing complaints",
    detail: "Problems reported to HPD, grouped by complaint so repeated problem rows are not mistaken for separate complaints.",
  },
  {
    source: "DOB",
    title: "Building complaints and enforcement",
    detail: "Supplemental Department of Buildings complaints, civil penalties, safety violations, and OATH/ECB summonses, shown as separate record types.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="home-intro">
          <div className="page-shell home-grid">
            <div className="home-copy">
              <p className="home-kicker">A free building-record search for renters</p>
              <h1>Check a building’s record before you rent.</h1>
              <p className="home-lead">
                Search public housing complaints and agency-issued violations by address. Read the dated records, their source, and what each status means before deciding whether to rent.
              </p>
              <div className="home-facts" aria-label="Search information">
                <span><strong>Free</strong> to search</span>
                <span><strong>No account</strong> required</span>
                <span><strong>NYC</strong> records live</span>
              </div>
            </div>

            <aside className="search-workbench" aria-labelledby="search-workbench-title">
              <div className="workbench-heading">
                <div>
                  <p className="plain-label">Start with an address</p>
                  <h2 id="search-workbench-title">Search a building</h2>
                </div>
                <span className="coverage-stamp">New York City</span>
              </div>
              <SearchForm />
              <p className="workbench-note">
                Live lookup checks NYC HPD housing records and supplemental Department of Buildings records. Yonkers and New Jersey searches are not active yet.
              </p>
            </aside>
          </div>
        </section>

        <section className="record-section" id="records">
          <div className="page-shell record-layout">
            <div className="section-intro">
              <p className="plain-label">What the public record can show</p>
              <h2>Read the history, not a score.</h2>
              <p>Ownr keeps reports, violations, and enforcement records separate. Each entry retains its agency, date, status, and source so you can judge the information in context.</p>
              <Link href="/sources" className="inline-link">See the source catalog <ArrowUpRight size={15} /></Link>
            </div>
            <div className="record-ledger">
              {recordTypes.map((record) => (
                <article className="record-ledger-row" key={record.title}>
                  <span className="record-agency">{record.source}</span>
                  <div>
                    <h3>{record.title}</h3>
                    <p>{record.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="coverage-band">
          <div className="page-shell coverage-band-inner">
            <div>
              <p className="plain-label">Current coverage</p>
              <h2>New York City</h2>
              <p>HPD and DOB address lookups are connected for NYC. Searches for other regions will be enabled when their records can be queried reliably.</p>
            </div>
            <div className="future-regions" aria-label="Planned regions">
              <span>In development</span>
              <p>Yonkers</p>
              <p>New Jersey</p>
            </div>
          </div>
        </section>

        <section className="source-section" id="sources">
          <div className="page-shell source-layout">
            <div className="source-intro">
              <p className="plain-label">Where the information comes from</p>
              <h2>Start with the agency record.</h2>
              <p>Ownr uses public government datasets and links back to the original source. Dataset availability and update schedules can differ.</p>
              <Link href="/sources" className="inline-link">Read source notes <ArrowUpRight size={15} /></Link>
            </div>
            <div className="source-list-panel">
              <div className="source-list-heading"><strong>Documented public sources</strong><span>Official agency links</span></div>
              <SourceList limit={3} />
              <Link href="/sources" className="source-list-more">View all source documentation <ArrowUpRight size={14} /></Link>
            </div>
          </div>
        </section>

        <section className="interpretation-band">
          <div className="page-shell interpretation-inner">
            <div>
              <p className="plain-label">Important when reviewing a building</p>
              <h2>A record is a starting point.</h2>
            </div>
            <p>A complaint is a report, not proof that a condition exists. An open violation is active in the agency's records, but it does not confirm whether the physical condition has since been corrected. Missing or unavailable records do not mean a building is safe. Ownr does not assign a pass/fail housing grade.</p>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="page-shell footer-inner">
          <div className="footer-main">
            <Link href="/" className="footer-wordmark">ownr<span>.</span></Link>
            <p>Free public housing-record research for renters in New York City. Additional regional coverage is in development.</p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <Link href="/sources">Data sources</Link>
            <Link href="/about">About Ownr</Link>
            <a href="https://github.com/n0nam3-bot/Ownr" target="_blank" rel="noreferrer">GitHub <ExternalLink size={13} /></a>
          </nav>
          <p className="footer-legal">Ownr is an independent research tool. Verify important information against the original public record. Public-record information may be incomplete, delayed, or corrected by the source agency.</p>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} Ownr</span><span>Free access. Public records. No pass/fail score.</span></div>
        </div>
      </footer>
    </>
  );
}
