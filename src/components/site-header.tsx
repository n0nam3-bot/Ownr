import Link from "next/link";
import { Menu } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner page-shell">
        <Link href="/" className="brand-link" aria-label="Ownr home">
          <BrandMark />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/#records">What you can check</Link>
          <Link href="/sources">Data sources</Link>
          <Link href="/about">About</Link>
        </nav>
        <div className="header-actions">
          <span className="account-note">Free public-record search</span>
          <Link className="header-cta" href="/#search">Search a building</Link>
        </div>
        <details className="mobile-nav">
          <summary aria-label="Open navigation"><Menu size={21} /></summary>
          <div className="mobile-nav-panel">
            <Link href="/#records">What you can check</Link>
            <Link href="/sources">Data sources</Link>
            <Link href="/about">About</Link>
            <Link href="/#search">Search a building</Link>
          </div>
        </details>
      </div>
    </header>
  );
}
