import { House } from "lucide-react";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand-lockup" aria-label="Ownr">
      <span className="brand-icon" aria-hidden="true">
        <House size={20} strokeWidth={2.4} />
      </span>
      {!compact && <span className="brand-name">ownr<span>.</span></span>}
    </span>
  );
}
