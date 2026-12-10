import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  FileWarning,
  MessageSquareText,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SearchForm } from "@/components/search-form";
import { CoverageCard } from "@/components/coverage-card";
import { SourceList } from "@/components/source-list";
import { jurisdictions } from "@/lib/jurisdictions/registry";

const capabilities = [
  {
    number: "01",
    icon: FileWarning,
    title: "See housing violations",
    copy: "Review HPD violation classes, open and closed status, inspection dates, and the conditions recorded against a building.",
  },
  {
    number: "02",
    icon: MessageSquareText,
    title: "Read complaint history",
    copy: "See what residents reported, when complaints were received, which problems were associated with each complaint, and the recorded status.",
  },
  {
    number: "03",
    icon: CalendarClock,
    title: "Check dates and sources",
    copy: "Compare the dates on the public record and open the original government source before making a rental decision.",
  },
];

const features = [
  { icon: FileWarning, title: "Official violations", copy: "Open and closed housing-code violations, HPD hazard classes, inspection dates, and source links." },
  { icon: MessageSquareText, title: "Reported complaints", copy: "Reported heat, hot water, leaks, pests, and other housing problems—clearly separated from verified violations." },
  { icon: ShieldCheck, title: "Free public access", copy: "No visitor account, subscription, paid report, or paywall to search the connected public records." },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="page-shell hero-layout">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-line" /> RENTAL RESEARCH. PUBLIC RECORDS.</div>
              <h1>Check the building<br /><em>before you move in.</em></h1>
              <p className="hero-subtitle">
                Look up a building's public housing history. Review reported problems and official violations before you decide whether to rent there.
              </p>
              <div className="hero-trust-row">
                <span><ShieldCheck size={15} /> Free to use</span>
                <span><BadgeCheck size={15} /> Government sources</span>
              </div>
            </div>
            <div className="hero-search-area">
              <div className="search-heading">
                <div>
                  <span className="small-kicker">FREE PUBLIC HOUSING HISTORY</span>
                  <h2>Look up a building</h2>
                </div>
                <span className="search-count">NO ACCOUNT NEEDED</span>
              </div>
              <SearchForm />
              <div className="search-hints">
                <span>Street address</span><i />
                <span>Borough and ZIP</span><i />
                <span>Free public records</span>
              </div>
              <p className="search-readiness"><span className="readiness-dot" /> NYC HPD + DOB connectors implemented · production checks pending</p>
            </div>
          </div>
          <div className="hero-bottom page-shell">
            <span>BUILT FOR RENTAL DUE DILIGENCE</span>
            <div className="hero-regions">
              <span>New York City</span><b>·</b><span>Yonkers</span><b>·</b><span>New Jersey</span>
            </div>
            <ArrowDownRight size={18} />
          </div>
        </section>

        <section className="coverage-section section-pad" id="coverage">
          <div className="page-shell">
            <div className="section-heading split-heading">
              <div>
                <span className="section-kicker">START WITH THE BUILDING</span>
                <h2>Know what has<br />been reported.</h2>
              </div>
              <div className="section-heading-side">
                <p>Housing records are maintained by local agencies. Ownr brings the connected records into one free search while preserving their dates, status, source, and limitations.</p>
                <span className="coverage-status"><span className="status-dot" /> NYC HPD + DOB CONNECTORS</span>
              </div>
            </div>
            <div className="coverage-grid">
              {jurisdictions.map((item) => <CoverageCard key={item.id} item={item} />)}
            </div>
          </div>
        </section>

        <section className="how-section section-pad" id="how-it-works">
          <div className="page-shell">
            <div className="section-heading">
              <span className="section-kicker">A BETTER WAY TO CHECK A RENTAL</span>
              <h2>Look at the history.<br /><em>Not just the listing.</em></h2>
              <p className="section-intro">A fresh coat of paint does not show a building's record. Ownr puts public complaints and violations first so renters can ask better questions before signing a lease.</p>
            </div>
            <div className="steps-grid">
              {capabilities.map(({ number, icon: Icon, title, copy }) => (
                <article className="step-card" key={number}>
                  <div className="step-top"><span>{number}</span><Icon size={22} strokeWidth={1.7} /></div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
            <div className="evidence-note">
              <div className="evidence-note-icon"><ShieldCheck size={21} /></div>
              <div><strong>Records inform a decision; they do not make it for you.</strong><p>A complaint is not proof that a condition exists. An open violation is active in the agency's records, but does not confirm whether the physical condition has since been corrected. Ownr does not assign a pass/fail housing grade.</p></div>
              <Link href="/sources" className="text-link">Review source standards <ArrowUpRight size={15} /></Link>
            </div>
          </div>
        </section>

        <section className="features-section section-pad">
          <div className="page-shell">
            <div className="section-heading feature-heading">
              <span className="section-kicker">FREE AND OPEN TO EVERYONE</span>
              <h2>Know what the record<br /><em>actually says.</em></h2>
            </div>
            <div className="features-grid">
              {features.map(({ icon: Icon, title, copy }, index) => (
                <article className="feature-card" key={title}>
                  <div className="feature-icon"><Icon size={23} strokeWidth={1.6} /></div>
                  <span className="feature-index">0{index + 1} / 03</span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                  <div className="feature-rule" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sources-section section-pad" id="sources">
          <div className="page-shell sources-layout">
            <div className="sources-intro">
              <span className="section-kicker">THE RECORD COMES FIRST</span>
              <h2>Built on public<br /><em>information.</em></h2>
              <p>Ownr's initial housing-history search uses government-maintained records. Each source carries its own update schedule, definitions, and limitations.</p>
              <Link href="/sources" className="outline-link">View source catalog <ArrowRight size={16} /></Link>
            </div>
            <div className="sources-panel">
              <div className="sources-panel-head"><span>OFFICIAL DATA SOURCES</span><span>{"CATALOG / 12 SOURCES"}</span></div>
              <SourceList limit={6} />
              <Link href="/sources" className="all-sources-link">Explore documented sources <ArrowUpRight size={15} /></Link>
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="page-shell closing-inner">
            <div><span className="section-kicker">CHECK BEFORE YOU COMMIT</span><h2>Look up the building.<br /><em>Ask informed questions.</em></h2></div>
            <a className="closing-button" href="#search">Start a free search <ArrowUpRight size={17} /></a>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="page-shell footer-inner">
          <div><span className="footer-brand">ownr<span>.</span></span><p>Free public housing-record research for the New York region.</p></div>
          <div className="footer-links"><Link href="/sources">Data sources</Link><Link href="/about">About Ownr</Link><a href="https://github.com/n0nam3-bot/Ownr" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a></div>
          <div className="footer-legal">Ownr is an independent research tool. Always verify important information against the original public record. Public-record information may be incomplete, delayed, or corrected by the source agency.</div>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} Ownr</span><span>Free access. Public records. No pass/fail score.</span></div>
        </div>
      </footer>
    </>
  );
}
