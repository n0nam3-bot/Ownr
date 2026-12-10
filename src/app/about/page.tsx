import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="subpage-main">
        <div className="page-shell subpage-shell about-shell">
          <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to Ownr</Link>
          <span className="section-kicker">ABOUT THE PROJECT</span>
          <h1>Public records.<br /><em>Clearer connections.</em></h1>
          <p>Ownr is an independent property research platform being developed for New York City, Yonkers, and New Jersey. Its goal is to make fragmented public property records easier to search and understand without overstating what those records prove.</p>
          <div className="about-principle"><ShieldCheck size={24} /><div><strong>Evidence before inference.</strong><p>Every ownership or entity relationship must be supported by cited records. Shared addresses, agents, or contacts alone are not proof of common ownership.</p></div></div>
          <p className="subpage-disclaimer">Ownr is not a government agency, law firm, title company, or consumer reporting agency. It is not a substitute for legal advice, a title search, or confirmation from the official record custodian.</p>
        </div>
      </main>
    </>
  );
}
