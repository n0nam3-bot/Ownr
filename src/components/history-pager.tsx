"use client";

import { useEffect, useMemo, useState } from "react";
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
type PaginationSource = "hpd_violations" | "hpd_complaints" | "dob_complaints" | "dob_enforcement";

function mergeHistoryRecords(existing: HistoryPagerRecord[], incoming: HistoryPagerRecord[]) {
  const merged = new Map(existing.map((record) => [record.key, record]));
  for (const record of incoming) {
    const current = merged.get(record.key);
    if (!current) {
      merged.set(record.key, record);
      continue;
    }
    const uniqueText = (values: Array<string | undefined>) => [...new Set(values.map((value) => value?.trim()).filter((value): value is string => Boolean(value)))].join(" · ");
    const detailMap = new Map<string, HistoryPagerDetail>();
    for (const detail of [...(current.details ?? []), ...(record.details ?? [])]) {
      detailMap.set(`${detail.label}|${detail.value}`, detail);
    }
    merged.set(record.key, {
      ...current,
      title: uniqueText([current.title, record.title]),
      status: uniqueText([current.status, record.status]) || undefined,
      summary: uniqueText([current.summary, record.summary]) || undefined,
      description: uniqueText([current.description, record.description]) || undefined,
      context: uniqueText([current.context, record.context]) || undefined,
      officialText: uniqueText([current.officialText, record.officialText]) || undefined,
      apartment: uniqueText([current.apartment ?? undefined, record.apartment ?? undefined]) || null,
      details: [...detailMap.values()],
      severity: current.severity === "hazard" || record.severity === "hazard"
        ? "hazard"
        : current.severity === "open" || record.severity === "open"
          ? "open"
          : current.severity ?? record.severity,
    });
  }
  return [...merged.values()].sort((a, b) => {
    const left = a.date ? Date.parse(a.date) : 0;
    const right = b.date ? Date.parse(b.date) : 0;
    return (Number.isFinite(right) ? right : 0) - (Number.isFinite(left) ? left : 0);
  });
}

export function HistoryPager({
  records,
  label,
  query,
  buildingId,
  paginationSource,
  hasMore: initialHasMore = false,
}: {
  records: HistoryPagerRecord[];
  label: string;
  query?: string;
  buildingId?: string;
  paginationSource?: PaginationSource;
  hasMore?: boolean;
}) {
  const [windowValue, setWindowValue] = useState("5");
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const [loadedRecords, setLoadedRecords] = useState(records);
  const [offset, setOffset] = useState(PAGE_SIZE);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageWarning, setPageWarning] = useState<string | null>(null);
  const [sourceCapReached, setSourceCapReached] = useState(false);

  useEffect(() => {
    setWindowValue("5");
    setShownCount(PAGE_SIZE);
    setLoadedRecords(records);
    setOffset(PAGE_SIZE);
    setHasMore(initialHasMore);
    setLoading(false);
    setPageError(null);
    setPageWarning(null);
    setSourceCapReached(false);
  }, [query, buildingId, paginationSource, records, initialHasMore]);

  const filteredRecords = useMemo(() => filterHistoryRecords(loadedRecords, windowValue), [loadedRecords, windowValue]);
  const visibleRecords = filteredRecords.slice(0, shownCount);
  const hiddenResolved = loadedRecords.length - filteredRecords.length;

  function changeWindow(value: string) {
    setWindowValue(value);
    setShownCount(PAGE_SIZE);
  }

  async function loadMore() {
    if (loading) return;
    if (visibleRecords.length < filteredRecords.length) {
      setShownCount((current) => current + PAGE_SIZE);
      return;
    }
    if (!hasMore || !paginationSource || !query) {
      setShownCount((current) => current + PAGE_SIZE);
      return;
    }

    setLoading(true);
    setPageError(null);
    setPageWarning(null);
    try {
      const response = await fetch("/api/search/history-page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, source: paginationSource, offset, buildingId }),
      });
      const payload = await response.json() as {
        records?: HistoryPagerRecord[];
        hasMore?: boolean;
        sourceCapReached?: boolean;
        nextOffset?: number;
        message?: string;
        warning?: string;
      };
      if (!response.ok || !Array.isArray(payload.records)) {
        throw new Error(payload.message ?? "The agency could not return the next history page.");
      }
      if (payload.records.length > 0) {
        setLoadedRecords((current) => mergeHistoryRecords(current, payload.records ?? []));
        setShownCount((current) => current + PAGE_SIZE);
      }
      setOffset(typeof payload.nextOffset === "number" ? payload.nextOffset : offset + PAGE_SIZE);
      setHasMore(Boolean(payload.hasMore));
      setSourceCapReached(Boolean(payload.sourceCapReached));
      setPageWarning(payload.warning ?? null);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "The next history page could not be loaded.");
    } finally {
      setLoading(false);
    }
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
          Showing {visibleRecords.length.toLocaleString()} of {filteredRecords.length.toLocaleString()} loaded records
          {windowValue !== "all" && hiddenResolved > 0 ? ` · ${hiddenResolved.toLocaleString()} older resolved records excluded` : ""}
        </p>
      </div>
      <div className={loadedRecords[0]?.variant === "dob" ? "dob-record-list" : styles.conditionList}>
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
                  <div key={`${record.key}-${detail.label}-${detail.value}`}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>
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
      {filteredRecords.length === 0 && !hasMore && <p className={styles.empty}>No records fall within this view. Older records with unresolved or unconfirmed status remain included; choose all available history to review every returned record.</p>}
      {hasMore && <p className={styles.archiveNote}>More records are available from the agency and will be requested only when you load another page.</p>}
      {sourceCapReached && <p className={styles.archiveNote}>Ownr reached its 50,000-offset safety limit for this source. Older records may remain in the original agency dataset; use the source link to continue the official search.</p>}
      {pageWarning && <p className={styles.archiveNote} role="status">{pageWarning}</p>}
      {pageError && <p className={styles.archiveNote} role="alert">{pageError}</p>}
      {(visibleRecords.length < filteredRecords.length || hasMore) && (
        <button className={styles.moreButton} type="button" onClick={loadMore} disabled={loading}>
          {loading ? "Loading agency records…" : pageError ? "Retry loading records" : `Load 25 more ${label}`}
        </button>
      )}
      {loadedRecords.length > filteredRecords.length && windowValue !== "all" && (
        <p className={styles.archiveNote}>Older records with an explicit closed or resolved status are excluded from this view, not deleted. Select “All available history” to review them as additional pages are loaded.</p>
      )}
    </div>
  );
}
