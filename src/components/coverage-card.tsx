import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, ShieldCheck } from "lucide-react";
import type { Jurisdiction } from "@/lib/jurisdictions/registry";

const icons = {
  nyc: Building2,
  yonkers: MapPin,
  new_jersey: ShieldCheck,
} as const;

export function CoverageCard({ item }: { item: Jurisdiction }) {
  const Icon = icons[item.id];
  return (
    <article className={`coverage-card coverage-${item.id}`}>
      <div className="coverage-card-top">
        <span className="coverage-icon"><Icon size={20} strokeWidth={1.8} /></span>
        <span className="status-pill"><span className="status-dot" /> Sources catalogued</span>
      </div>
      <h3>{item.name}</h3>
      <p className="coverage-region">{item.region}</p>
      <p className="coverage-note">{item.coverageNote}</p>
      <Link className="text-link" href={`/sources?region=${item.id}`}>
        Explore sources <ArrowUpRight size={15} />
      </Link>
    </article>
  );
}
