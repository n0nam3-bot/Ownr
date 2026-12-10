import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner page-shell">
        <Link href="/" className="brand-link" aria-label="Ownr home">
          <BrandMark />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="/#how-it-works">How it works</a>
          <a href="/#coverage">Coverage</a>
          <a href="/#sources">Data sources</a>
        </nav>
        <div className="header-actions">
          <span className="account-note">Public-record research</span>
          <a className="header-cta" href="/#search">
            Start a search <ArrowUpRight size={15} />
          </a>
        </div>
        <details className="mobile-nav">
          <summary aria-label="Open navigation"><Menu size={21} /></summary>
          <div className="mobile-nav-panel">
            <a href="/#how-it-works">How it works</a>
            <a href="/#coverage">Coverage</a>
            <a href="/sources">Data sources</a>
            <a href="/#search">Start a search</a>
          </div>
        </details>
      </div>
    </header>
  );
}
