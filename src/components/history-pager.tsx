"use client";

import { useMemo, useState } from "react";
import { filterHistoryRecords, HISTORY_WINDOWS } from "@/lib/history-window.mjs";
import { formatPublicDate } from "@/lib/date-format.mjs";
import styles from "./history-pager.module.css";

export type HistoryPagerDetail = { label: string; value: string };
export type HistoryPagerRecord = {
  key: string;
  variant: "condition" | "dob";
  kind?: string;
  title: string;
  status?: string;
  date: string | null;
  dateLabel: string;
  summary?: string;
  description?: string;
  details?: HistoryPagerDetail[];
  context?: string;
  officialText?: string;
  apartment?: string | null;
  severity?: "open" | "closed" | "hazard";
  tag?: string | null;
};

const PAGE_SIZE = 25;

export function HistoryPager({ records, label }: { records: HistoryPagerRecord[]; label: string }) {
  const [windowValue, setWindowValue] = useState("5");
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const filteredRecords = useMemo(() => filterHistoryRecords(records, windowValue), [records, windowValue]);
  const visibleRecords = filteredRecords.slice(0, shownCount);
  const hiddenResolved = records.length - filteredRecords.length;

  function changeWindow(value: string) {
    setWindowValue(value);
    setShownCount(PAGE_SIZE);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <label className={styles.filterLabel}>
          <span>History period</span>
          <select value={windowValue} onChange={(event) => changeWindow(event.target.value)}>
            {HISTORY_WINDOWS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
          </select>
        </label>
        <p className={styles.count} aria-live="polite">
          Showing {visibleRecords.length.toLocaleString()} of {filteredRecords.length.toLocaleString()} in this view
          {windowValue !== "all" && hiddenResolved > 0 ? ` · ${hiddenResolved.toLocaleString()} older resolved records excluded` : ""}
        </p>
      </div>
      <div className={records[0]?.variant === "dob" ? "dob-record-list" : styles.conditionList}>
        {visibleRecords.map((record) => record.variant === "dob" ? (
          <article className="dob-record-row" key={record.key}>
            <div className="dob-record-row-header">
              {record.kind && <span className="dob-record-kind">{record.kind}</span>}
              <strong>{record.title}</strong>
              {record.status && <span className="dob-record-status">{record.status}</span>}
            </div>
            {record.summary && <p className="dob-record-summary">{record.summary}</p>}
            <p className="dob-record-date">{record.dateLabel}: {formatPublicDate(record.date, "Date not provided")}</p>
            {record.description && <p className="dob-record-description">{record.description}</p>}
            {record.details && record.details.length > 0 && (
              <dl className="dob-record-details">
                {record.details.map((detail) => (
                  <div key={`${record.key}-${detail.label}`}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>
                ))}
              </dl>
            )}
          </article>
        ) : (
          <article className="condition-row" key={record.key}>
            <div className="condition-row-top">
              <div className="condition-row-labels">
                <strong>{record.title}</strong>
                {record.tag && <span className="condition-record-tag">{record.tag}</span>}
              </div>
              <span className={`condition-status${record.severity === "open" || record.severity === "hazard" ? " is-open" : ""}${record.severity === "hazard" ? " is-hazard" : ""}`}>
                {record.status ?? "Status not provided"}
              </span>
            </div>
            {(record.summary || record.context) && (
              <div className="condition-row-explanation"><p className="condition-row-summary">{[record.summary, record.context].filter(Boolean).join(" ")}</p></div>
            )}
            {record.officialText && <p className="condition-row-source-details">Agency record: {record.officialText}</p>}
            <span className="condition-date">{record.dateLabel}: {formatPublicDate(record.date, "Date not provided")}{record.apartment ? ` · Apartment ${record.apartment}` : ""}</span>
          </article>
        ))}
      </div>
      {filteredRecords.length === 0 && <p className={styles.empty}>No records fall within this view. Older records with unresolved or unconfirmed status remain included; choose all available history to review every returned record.</p>}
      {visibleRecords.length < filteredRecords.length && (
        <button className={styles.moreButton} type="button" onClick={() => setShownCount((current) => current + PAGE_SIZE)}>
          Load 25 more {label}
        </button>
      )}
      {records.length > filteredRecords.length && windowValue !== "all" && (
        <p className={styles.archiveNote}>Older records with an explicit closed or resolved status are excluded from this view, not deleted. Select “All available history” to see them.</p>
      )}
    </div>
  );
}
