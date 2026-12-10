import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="subpage-main">
        <div className="page-shell subpage-shell about-shell">
          <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to Ownr</Link>
          <h1>About Ownr</h1>
          <p>Ownr helps renters review public building-condition records before choosing a home. Address suggestions cover New York City, Yonkers, and New Jersey. Live HPD and Department of Buildings condition searches currently cover New York City; the other jurisdictions will be enabled when their records can be matched reliably.</p>
          <p className="subpage-disclaimer">A complaint is a report, not proof of a violation. An open agency status does not confirm the condition remains today. Always review the original agency record.</p>
        </div>
      </main>
    </>
  );
}
