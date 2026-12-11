"use client";

import { useState } from "react";
import type { NjConstructionPermit } from "@/lib/jurisdictions/new-jersey/records.mjs";
import { formatPublicDate } from "@/lib/date-format.mjs";
import { ArrowUpRight } from "lucide-react";
import styles from "./page.module.css";

const PAGE_SIZE = 25;

export function NewJerseyPermitPager({ permits }: { permits: NjConstructionPermit[] }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const visible = permits.slice(0, shown);
  return (
    <>
      <div className={styles.records}>
        {visible.map((permit) => (
          <article className={styles.permit} key={permit.id}>
            <div className={styles.permitTopline}>
              <span className={styles.permitStatus}>
                {permit.statusDescription ?? `Source status ${permit.sourceStatus ?? "not supplied"}`}
                {permit.sourceStatus ? ` · code ${permit.sourceStatus}` : ""}
              </span>
              <span className={styles.permitDate}>{formatPublicDate(permit.certificateDate || permit.permitDate, "Date unavailable")}</span>
            </div>
            <h3>{permit.permitTypeDescription ?? "Construction permit"}</h3>
            <dl className={styles.detailGrid}>
              <div><dt>Permit number</dt><dd>{permit.permitNumber ?? "Not supplied"}</dd></div>
              <div><dt>Permit date</dt><dd>{formatPublicDate(permit.permitDate, "Date unavailable")}</dd></div>
              <div><dt>Certificate date</dt><dd>{formatPublicDate(permit.certificateDate, "Date unavailable")}</dd></div>
              <div><dt>Original permit type</dt><dd>{permit.permitType ?? "Not supplied"}</dd></div>
              <div><dt>Tax block / lot</dt><dd>{permit.block ?? "—"} / {permit.lot ?? "—"}</dd></div>
              <div><dt>Source record ID</dt><dd>{permit.recordId}</dd></div>
            </dl>
            <a className={styles.recordLink} href={permit.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={14} aria-hidden="true" /></a>
          </article>
        ))}
      </div>
      {visible.length < permits.length && (
        <button type="button" className={styles.loadMore} onClick={() => setShown((current) => current + PAGE_SIZE)}>
          Load 25 more permits ({(permits.length - visible.length).toLocaleString()} remaining)
        </button>
      )}
    </>
  );
}
