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
          <Link href="/sources">Data sources</Link>
        </nav>
        <details className="mobile-nav">
          <summary aria-label="Open navigation"><Menu size={21} /></summary>
          <div className="mobile-nav-panel">
            <Link href="/sources">Data sources</Link>
          </div>
        </details>
      </div>
    </header>
  );
}
