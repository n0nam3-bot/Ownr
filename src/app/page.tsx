import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  FileSearch,
  GitBranch,
  Map,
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
    icon: SearchCheck,
    title: "Start with an address",
    copy: "Start with a street address. NYC HPD registration and building-condition records are the first live lookup; broader search types are next.",
  },
  {
    number: "02",
    icon: GitBranch,
    title: "Follow the connections",
    copy: "See which public records connect a property to an entity, contact, or other building.",
  },
  {
    number: "03",
    icon: FileSearch,
    title: "Check the underlying record",
    copy: "Review the source, record date, status, and evidence behind each ownership connection.",
  },
];

const features = [
  { icon: Building2, title: "Property profiles", copy: "Parcel identifiers, building details, recorded owner information, and source links." },
  { icon: GitBranch, title: "Ownership connections", copy: "Evidence-backed links between properties, LLCs, registered contacts, and organizations." },
  { icon: Map, title: "Portfolio maps", copy: "Understand where related properties sit across neighborhoods, counties, and state lines." },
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
              <div className="eyebrow"><span className="eyebrow-line" /> PUBLIC RECORDS. CONNECTED.</div>
              <h1>Know who owns<br /><em>the property.</em></h1>
              <p className="hero-subtitle">
                Look beyond the building. Explore the people, companies, and public records connected to properties across the New York region.
              </p>
              <div className="hero-trust-row">
                <span><ShieldCheck size={15} /> Evidence-led research</span>
                <span><BadgeCheck size={15} /> Public sources</span>
              </div>
            </div>
            <div className="hero-search-area">
              <div className="search-heading">
                <div>
                  <span className="small-kicker">PROPERTY & OWNER LOOKUP</span>
                  <h2>What are you looking for?</h2>
                </div>
                <span className="search-count">3 REGIONS</span>
              </div>
              <SearchForm />
              <div className="search-hints">
                <span>Try an address</span><i />
                <span>Borough and ZIP</span><i />
                <span>Owner / LLC search next</span>
              </div>
              <p className="search-readiness"><span className="readiness-dot" /> NYC HPD address connector implemented · Yonkers and NJ integrations in progress</p>
            </div>
          </div>
          <div className="hero-bottom page-shell">
            <span>BUILT FOR THE NEW YORK REGION</span>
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
                <span className="section-kicker">ONE SEARCH. THREE JURISDICTIONS.</span>
                <h2>Start with where<br />the property is.</h2>
              </div>
              <div className="section-heading-side">
                <p>Property records are maintained by different agencies. Ownr brings those sources into one research experience while preserving the origin and limitations of every record.</p>
                <span className="coverage-status"><span className="status-dot" /> SOURCE CATALOG ESTABLISHED</span>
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
              <span className="section-kicker">THE OWNR APPROACH</span>
              <h2>Research the record.<br /><em>Understand the network.</em></h2>
              <p className="section-intro">A property is one part of a bigger picture. Ownr is being built to make that picture easier to research, verify, and understand.</p>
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
              <div><strong>Connections should be explainable.</strong><p>A shared address, agent, or contact is not proof of common ownership. Ownr will show what the record establishes—and what it does not.</p></div>
              <Link href="/sources" className="text-link">Our data standards <ArrowUpRight size={15} /></Link>
            </div>
          </div>
        </section>

        <section className="features-section section-pad">
          <div className="page-shell">
            <div className="section-heading feature-heading">
              <span className="section-kicker">BUILT FOR DEEPER RESEARCH</span>
              <h2>More than a name<br />on a tax record.</h2>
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
              <p>Ownr's source catalog starts with government-maintained records. Each integration will carry its own update schedule, field definitions, and limitations.</p>
              <Link href="/sources" className="outline-link">View source catalog <ArrowRight size={16} /></Link>
            </div>
            <div className="sources-panel">
              <div className="sources-panel-head"><span>OFFICIAL DATA SOURCES</span><span>{"CATALOG / 10+"}</span></div>
              <SourceList limit={6} />
              <Link href="/sources" className="all-sources-link">Explore all documented sources <ArrowUpRight size={15} /></Link>
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="page-shell closing-inner">
            <div><span className="section-kicker">THE NEW YORK REGION, CONNECTED</span><h2>Find the record.<br /><em>See the connections.</em></h2></div>
            <a className="closing-button" href="#search">Start with a property <ArrowUpRight size={17} /></a>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="page-shell footer-inner">
          <div><span className="footer-brand">ownr<span>.</span></span><p>Public property research for the New York region.</p></div>
          <div className="footer-links"><Link href="/sources">Data sources</Link><Link href="/about">About Ownr</Link><a href="https://github.com/n0nam3-bot/Ownr" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a></div>
          <div className="footer-legal">Ownr is an independent research tool. Always verify important information against the original public record. Public-record information may be incomplete, delayed, or corrected by the source agency.</div>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} Ownr</span><span>Built around evidence, not assumptions.</span></div>
        </div>
      </footer>
    </>
  );
}
