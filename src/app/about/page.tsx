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
          <h1>Check the record.<br /><em>Before you move in.</em></h1>
          <p>Ownr is an independent, free public-record research tool being developed for renters across New York City, Yonkers, and New Jersey. Its first priority is making building-level housing complaints and violations easier to find before someone commits to a rental.</p>
          <div className="about-principle"><ShieldCheck size={24} /><div><strong>Free public access.</strong><p>Core building searches are intended to remain free for visitors, with no account requirement, paid report, subscription, or paywall. Ownr uses public government records and links visitors back to the source agency.</p></div></div>
          <p className="subpage-disclaimer">A complaint is a report, not proof that a condition exists. An open violation is active in the agency's records, but does not confirm whether the physical condition has since been corrected. Ownr does not grade a building or replace an in-person inspection, official record review, or legal advice.</p>
        </div>
      </main>
    </>
  );
}
