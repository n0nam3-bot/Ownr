import Link from "next/link";
import type { ReactNode } from "react";
import type { NycHpdProperty } from "@/lib/jurisdictions/nyc/hpd.mjs";
import type { NycDobSearchResult } from "@/lib/jurisdictions/nyc/dob.mjs";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Database,
  ExternalLink,
  FileWarning,
  MapPin,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SearchForm } from "@/components/search-form";
import { runPropertySearch, getSearchErrorMessage, type SearchRegion } from "@/lib/search/service";

export const dynamic = "force-dynamic";

type SourceStatus = {
  id: string;
  title: string;
  status: string;
  recordCount: number;
  truncated?: boolean;
  error: string | null;
};

function displayDate(value: string | null | undefined) {
  if (!value) return "Date not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

function displayDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children} <ExternalLink size={13} /></a>;
}

function UnavailableMessage({ message, sourceLinks }: { message: string; sourceLinks?: Record<string, string> }) {
  return (
    <section className="not-ready-panel" aria-live="polite">
      <p className="plain-label">Connector status</p>
      <h2>That search is not available yet.</h2>
      <p>{message}</p>
      {sourceLinks && <div className="not-ready-actions source-shortcuts">
        {Object.entries(sourceLinks).map(([key, url]) => <SourceLink href={url} key={key}>{key.replaceAll(/([A-Z])/g, " $1").replaceAll("_", " ")}</SourceLink>)}
      </div>}
      <div className="not-ready-actions">
        <Link href="/sources" className="solid-link">Browse source catalog <ArrowUpRight size={15} /></Link>
        <Link href="/" className="text-link">Return home</Link>
      </div>
    </section>
  );
}

function groupComplaintProblems(problems: NycHpdProperty["complaints"]) {
  const groups = new Map<string, {
    key: string;
    complaintId: string | null;
    receivedDate: string | null;
    categories: Set<string>;
    statuses: Set<string>;
    descriptions: Set<string>;
    apartments: Set<string>;
    problemCount: number;
  }>();

  for (const problem of problems) {
    const key = problem.complaintId ?? `problem:${problem.problemId ?? `${problem.receivedDate}-${problem.majorCategory}`}`;
    let group = groups.get(key);
    if (!group) {
      group = {
        key,
        complaintId: problem.complaintId,
        receivedDate: problem.receivedDate,
        categories: new Set(),
        statuses: new Set(),
        descriptions: new Set(),
        apartments: new Set(),
        problemCount: 0,
      };
      groups.set(key, group);
    }
    group.problemCount += 1;
    if (problem.receivedDate && (!group.receivedDate || Date.parse(problem.receivedDate) > Date.parse(group.receivedDate))) {
      group.receivedDate = problem.receivedDate;
    }
    const category = [problem.majorCategory, problem.minorCategory].filter(Boolean).join(" / ");
    if (category) group.categories.add(category);
    if (problem.problemStatus) group.statuses.add(problem.problemStatus);
    if (problem.statusDescription) group.descriptions.add(problem.statusDescription);
    if (problem.apartment) group.apartments.add(problem.apartment);
  }

  return [...groups.values()].sort((left, right) =>
    (Date.parse(right.receivedDate ?? "") || 0) - (Date.parse(left.receivedDate ?? "") || 0),
  );
}

function ConditionRow({
  title,
  status,
  description,
  dateLabel,
  apartment,
  severity,
  tag,
}: {
  title: string;
  status: string;
  description?: string | null;
  dateLabel: string;
  apartment?: string | null;
  severity?: "open" | "closed" | "hazard";
  tag?: string | null;
}) {
  return (
    <div className="condition-row">
      <div className="condition-row-top">
        <div className="condition-row-labels"><strong>{title}</strong>{tag && <span className="condition-record-tag">{tag}</span>}</div>
        <span className={`condition-status${severity === "open" || severity === "hazard" ? " is-open" : ""}${severity === "hazard" ? " is-hazard" : ""}`}>
          {status}
        </span>
      </div>
      {description && <p>{description}</p>}
      <span className="condition-date">{dateLabel}{apartment ? `, Apt ${apartment}` : ""}</span>
    </div>
  );
}

function PropertyResult({
  property,
  observedAt,
  sourceStatuses,
}: {
  property: NycHpdProperty;
  observedAt: string;
  sourceStatuses: Record<string, SourceStatus>;
}) {
  const violations = [...property.violations].sort((left, right) => {
    const openOrder = Number(right.status === "Open") - Number(left.status === "Open");
    if (openOrder) return openOrder;
    return (Date.parse(right.inspectionDate ?? "") || 0) - (Date.parse(left.inspectionDate ?? "") || 0);
  });
  const complaintGroups = groupComplaintProblems(property.complaints);
  const counts = property.counts;
  const violationSource = sourceStatuses.violations;
  const complaintSource = sourceStatuses.complaints;
  const violationDataAvailable = violationSource?.status === "retrieved";
  const complaintDataAvailable = complaintSource?.status === "retrieved";
  const openHighHazardCount = counts.openClassBViolations + counts.openClassCViolations;
  const visibleViolations = violations.slice(0, 10);
  const visibleComplaints = complaintGroups.slice(0, 10);

  return (
    <article className="property-result-card">
      <div className="property-result-topline">
        <span className="property-source-tag"><Database size={13} /> HPD building record</span>
        <span className="property-borough"><MapPin size={13} /> {property.borough}</span>
      </div>
      <div className="property-result-heading">
        <div>
          <h2>{property.address || "Address not provided"}</h2>
          <p>{property.borough}{property.zip ? `, NY ${property.zip}` : ", NY"}</p>
        </div>
        <span className="building-id">HPD building ID {property.buildingId}</span>
      </div>

      <section className="result-subsection condition-history-section">
        <div className="result-subsection-heading">
          <h3>Complaints &amp; violations</h3>
          <span>Primary renter research</span>
        </div>
        <div className="condition-counts renter-condition-counts">
          <div><strong>{violationDataAvailable ? counts.openViolations.toLocaleString() : "—"}</strong><span>Open HPD violations</span></div>
          <div className={violationDataAvailable && counts.openClassBViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationDataAvailable ? counts.openClassBViolations.toLocaleString() : "—"}</strong><span>Open Class B — hazardous</span>
          </div>
          <div className={violationDataAvailable && counts.openClassCViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationDataAvailable ? counts.openClassCViolations.toLocaleString() : "—"}</strong><span>Open Class C — immediately hazardous</span>
          </div>
          <div className={violationDataAvailable && counts.openRentImpairingViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationDataAvailable ? counts.openRentImpairingViolations.toLocaleString() : "—"}</strong><span>Open rent-impairing violations</span>
          </div>
          <div><strong>{complaintDataAvailable ? counts.complaints.toLocaleString() : "—"}</strong><span>Distinct HPD complaints</span></div>
          <div><strong>{complaintDataAvailable ? counts.complaintProblems.toLocaleString() : "—"}</strong><span>Reported problem records</span></div>
        </div>
        {violationDataAvailable && openHighHazardCount > 0 && (
          <div className="hazard-notice" role="note">
            <AlertTriangle size={17} />
            <p>
              HPD's records include {counts.openClassBViolations} open Class B hazardous violation{counts.openClassBViolations === 1 ? "" : "s"}
              {counts.openClassCViolations > 0 ? ` and ${counts.openClassCViolations} open Class C immediately hazardous violation${counts.openClassCViolations === 1 ? "" : "s"}` : ""}.
              Review the underlying records and current condition before making a housing decision.
              {counts.openRentImpairingViolations > 0 ? ` HPD also flags ${counts.openRentImpairingViolations} open rent-impairing violation${counts.openRentImpairingViolations === 1 ? "" : "s"}.` : ""}
            </p>
          </div>
        )}

        <div className="condition-columns">
          <div className="condition-list">
            <h4><FileWarning size={15} /> HPD housing-code violations</h4>
            {!violationDataAvailable ? (
              <p className="empty-subsection">HPD's violations dataset could not be retrieved. This is unknown, not zero. Check the source status below.</p>
            ) : violations.length > 0 ? (
              <>
                {visibleViolations.map((violation) => (
                  <ConditionRow
                    key={violation.id ?? `${violation.description}-${violation.inspectionDate}`}
                    title={violation.classLabel}
                    status={violation.status === "Open" ? "Open in HPD records" : violation.status === "Closed" ? "Closed in HPD records" : violation.status}
                    severity={violation.status === "Open" && violation.classCode === "C" ? "hazard" : violation.status === "Open" ? "open" : "closed"}
                    description={violation.description}
                    dateLabel={`Inspected ${displayDate(violation.inspectionDate)}${violation.id ? `; violation #${violation.id}` : ""}`}
                    apartment={violation.apartment}
                    tag={violation.rentImpairing ? "HPD rent-impairing" : null}
                  />
                ))}
                {violations.length > visibleViolations.length && (
                  <details className="remaining-records">
                    <summary>View { (violations.length - visibleViolations.length).toLocaleString() } more violation records</summary>
                    {violations.slice(visibleViolations.length).map((violation) => (
                      <ConditionRow
                        key={violation.id ?? `${violation.description}-${violation.inspectionDate}`}
                        title={violation.classLabel}
                        status={violation.status === "Open" ? "Open in HPD records" : violation.status === "Closed" ? "Closed in HPD records" : violation.status}
                        severity={violation.status === "Open" && violation.classCode === "C" ? "hazard" : violation.status === "Open" ? "open" : "closed"}
                        description={violation.description}
                        dateLabel={`Inspected ${displayDate(violation.inspectionDate)}${violation.id ? `; violation #${violation.id}` : ""}`}
                        apartment={violation.apartment}
                        tag={violation.rentImpairing ? "HPD rent-impairing" : null}
                      />
                    ))}
                  </details>
                )}
                <p className="more-records-note">
                  Showing {visibleViolations.length} of {violations.length.toLocaleString()} returned violation records.
                  {violationSource.truncated ? " The 5,000-record query cap was reached; more records may exist." : ""}
                </p>
              </>
            ) : (
              <p className="empty-subsection">No HPD violation rows were returned for this building in the connected dataset. This does not rule out violations held by other agencies or records not captured by this search.</p>
            )}
            <SourceLink href={property.sourceLinks.violations}>Open HPD violation dataset</SourceLink>
          </div>

          <div className="condition-list complaint-list">
            <h4><CircleAlert size={15} /> HPD housing complaints</h4>
            {!complaintDataAvailable ? (
              <p className="empty-subsection">HPD's complaints dataset could not be retrieved. This is unknown, not zero. Check the source status below.</p>
            ) : complaintGroups.length > 0 ? (
              <>
                {visibleComplaints.map((complaint) => (
                  <ConditionRow
                    key={complaint.key}
                    title={[...complaint.categories].join(" / ") || "Reported housing problem"}
                    status={[...complaint.statuses].join(" / ") || "Status not stated"}
                    description={[...complaint.descriptions].join(" / ") || (complaint.problemCount > 1 ? `${complaint.problemCount} reported problems were attached to this complaint.` : null)}
                    dateLabel={`Received ${displayDate(complaint.receivedDate)}${complaint.complaintId ? `; complaint #${complaint.complaintId}` : ""}`}
                    apartment={[...complaint.apartments].join(", ") || null}
                  />
                ))}
                {complaintGroups.length > visibleComplaints.length && (
                  <details className="remaining-records">
                    <summary>View {(complaintGroups.length - visibleComplaints.length).toLocaleString()} more complaints</summary>
                    {complaintGroups.slice(visibleComplaints.length).map((complaint) => (
                      <ConditionRow
                        key={complaint.key}
                        title={[...complaint.categories].join(" / ") || "Reported housing problem"}
                        status={[...complaint.statuses].join(" / ") || "Status not stated"}
                        description={[...complaint.descriptions].join(" / ") || (complaint.problemCount > 1 ? `${complaint.problemCount} reported problems were attached to this complaint.` : null)}
                        dateLabel={`Received ${displayDate(complaint.receivedDate)}${complaint.complaintId ? `; complaint #${complaint.complaintId}` : ""}`}
                        apartment={[...complaint.apartments].join(", ") || null}
                      />
                    ))}
                  </details>
                )}
                <p className="more-records-note">
                  Showing {visibleComplaints.length} of {complaintGroups.length.toLocaleString()} distinct complaints from {counts.complaintProblems.toLocaleString()} problem records.
                  {complaintSource.truncated ? " The 5,000-record query cap was reached; more records may exist." : ""}
                </p>
              </>
            ) : (
              <p className="empty-subsection">No HPD complaint problem rows were returned for this building in the connected dataset. This does not rule out complaints held by other agencies or records not captured by this search.</p>
            )}
            <SourceLink href={property.sourceLinks.complaints}>Open HPD complaint dataset</SourceLink>
          </div>
        </div>
        <p className="evidence-caveat">
          A complaint is a report, not proof that a condition exists. HPD violation classes describe the agency's classification; an open status is active in HPD's records and does not prove the condition remains unchanged today. HPD's Rent-Impairing flag identifies a source-classified condition that constitutes, or if not promptly corrected may constitute, a fire hazard or serious threat to occupants. Ownr shows the flag as published and does not assign a pass/fail housing grade.
        </p>
      </section>

      <details className="secondary-property-details">
        <summary>Building and parcel details</summary>
        <div className="property-facts-grid">
          <div><span>BBL</span><strong>{property.bbl ?? "Not provided"}</strong></div>
          <div><span>BIN</span><strong>{property.bin ?? "Not provided"}</strong></div>
          <div><span>Block / Lot</span><strong>{property.block ?? "—"} / {property.lot ?? "—"}</strong></div>
          <div><span>Community board</span><strong>{property.communityBoard ?? "Not provided"}</strong></div>
          <div><span>HPD building class</span><strong>{property.buildingProfile.dobBuildingClass ?? "Not provided"}</strong></div>
          <div><span>Legal stories</span><strong>{property.buildingProfile.legalStories ?? "Not provided"}</strong></div>
          <div><span>Class A apartments</span><strong>{property.buildingProfile.legalClassAUnits ?? "Not provided"}</strong></div>
          <div><span>Class B rooms</span><strong>{property.buildingProfile.legalClassBUnits ?? "Not provided"}</strong></div>
          <div><span>Management program</span><strong>{property.buildingProfile.managementProgram ?? "Not stated"}</strong></div>
          <div><span>HPD record status</span><strong>{property.buildingProfile.recordStatus ?? "Not stated"}</strong></div>
        </div>
        <p className="evidence-caveat">Building details are shown as published by HPD and may not describe every use, unit, or current physical condition.</p>
        <SourceLink href={property.buildingProfile.sourceUrl}>HPD building information source</SourceLink>
      </details>

      <footer className="property-result-footer">
        <span><CalendarDays size={13} /> Retrieved {displayDateTime(observedAt)}</span>
        <div>
          <SourceLink href={property.sourceLinks.buildings}>HPD building index</SourceLink>
          <SourceLink href={property.sourceLinks.hpdOnline}>HPD Online</SourceLink>
        </div>
      </footer>
    </article>
  );
}

function DobAgencyHistory({ records }: { records: NycDobSearchResult | null | undefined }) {
  if (!records || records.status !== "success") return null;
  const complaintRows = records.complaints.slice(0, 10);
  const violationRows = [
    ...records.legacyViolations.map((row) => ({
      key: `legacy-${row.id ?? row.violationNumber ?? row.issueDate}`,
      title: `DOB violation${row.violationNumber ? ` #${row.violationNumber}` : ""}`,
      status: row.dispositionDate ? "Disposition date recorded" : "No disposition date listed",
      description: [row.violationType, row.description, row.dispositionComments].filter(Boolean).join(" / "),
      date: row.issueDate,
      source: "DOB BIS civil penalty",
    })),
    ...records.safetyViolations.map((row) => ({
      key: `safety-${row.id ?? row.issueDate}`,
      title: `DOB NOW safety violation${row.violationNumber ? ` #${row.violationNumber}` : ""}`,
      status: row.status ?? "Status not stated",
      description: [row.violationType, row.remarks, row.deviceType ? `Device: ${row.deviceType}` : null].filter(Boolean).join(" / "),
      date: row.issueDate,
      source: "DOB NOW",
    })),
    ...records.ecbViolations.map((row) => ({
      key: `ecb-${row.id ?? row.issueDate}`,
      title: `OATH/ECB summons${row.violationNumber ? ` #${row.violationNumber}` : ""}`,
      status: row.status ?? "Status not stated",
      description: [row.severity ? `Severity: ${row.severity}` : null, row.violationType, row.dobViolationNumber ? `DOB violation #${row.dobViolationNumber}` : null].filter(Boolean).join(" / "),
      date: row.issueDate,
      source: "OATH/ECB",
    })),
  ].sort((left, right) => (Date.parse(right.date ?? "") || 0) - (Date.parse(left.date ?? "") || 0));
  const complaintLinks = records.sourceLinks.complaints;
  const hasAnyRows = complaintRows.length > 0 || violationRows.length > 0;
  const sourceStatuses = Object.values(records.sources);
  const allUnavailable = sourceStatuses.length > 0 && sourceStatuses.every((source) => source.status === "unavailable");
  const hasUnavailableSource = sourceStatuses.some((source) => source.status === "unavailable");

  return (
    <section className="result-subsection dob-history-section">
      <div className="result-subsection-heading">
        <h3>Additional NYC Department of Buildings records</h3>
        <span>Supplemental public history</span>
      </div>
      <p className="evidence-caveat">DOB records are separate from HPD housing-maintenance records. DOB complaints include reports received by the agency; DOB civil penalties, DOB NOW safety violations, and OATH/ECB summonses have different procedures and status meanings. They are not interchangeable with HPD violations.</p>
      {allUnavailable ? (
        <p className="empty-subsection">NYC DOB sources could not be retrieved for this search. This is unknown, not zero. Review HPD records above and retry later.</p>
      ) : !hasAnyRows && hasUnavailableSource ? (
        <p className="empty-subsection">Some DOB sources could not be retrieved, and the sources that responded returned no matching rows. This is an incomplete search, not a finding that the building has no DOB history. Review each source status below and retry later.</p>
      ) : !hasAnyRows ? (
        <p className="empty-subsection">No matching rows were returned from the DOB datasets that were queried. This does not establish that no other building or agency records exist.</p>
      ) : (
        <div className="condition-columns">
          <div className="condition-list complaint-list">
            <h4><CircleAlert size={15} /> DOB complaints received</h4>
            {records.complaints.length ? (
              <>
                {complaintRows.map((row) => (
                  <ConditionRow
                    key={row.id ?? `${row.dateEntered}-${row.category}`}
                    title={`${row.category ? `Category ${row.category}` : "DOB building complaint"}${row.id ? `, record #${row.id}` : ""}`}
                    status={row.status ?? "Status not stated"}
                    description={[row.dispositionCode ? `Disposition code: ${row.dispositionCode}` : null, row.dispositionDate ? `Disposition date: ${displayDate(row.dispositionDate)}` : null, row.inspectionDate ? `Inspection date: ${displayDate(row.inspectionDate)}` : null].filter(Boolean).join(" / ") || null}
                    dateLabel={`Entered ${displayDate(row.dateEntered)}${row.unit ? `, Unit ${row.unit}` : ""}`}
                  />
                ))}
                {records.complaints.length > complaintRows.length && <details className="remaining-records"><summary>View {(records.complaints.length - complaintRows.length).toLocaleString()} more DOB complaint records</summary>{records.complaints.slice(complaintRows.length).map((row) => <ConditionRow key={row.id ?? `${row.dateEntered}-${row.category}`} title={`${row.category ? `Category ${row.category}` : "DOB building complaint"}${row.id ? `, record #${row.id}` : ""}`} status={row.status ?? "Status not stated"} description={[row.dispositionCode ? `Disposition code: ${row.dispositionCode}` : null, row.dispositionDate ? `Disposition date: ${displayDate(row.dispositionDate)}` : null, row.inspectionDate ? `Inspection date: ${displayDate(row.inspectionDate)}` : null].filter(Boolean).join(" / ") || null} dateLabel={`Entered ${displayDate(row.dateEntered)}${row.unit ? `, Unit ${row.unit}` : ""}`} />)}</details>}
              </>
            ) : <p className="empty-subsection">No DOB complaint rows were returned.</p>}
            <SourceLink href={complaintLinks}>Open DOB complaints dataset</SourceLink>
          </div>
          <div className="condition-list">
            <h4><FileWarning size={15} /> DOB violations and summonses</h4>
            {violationRows.length ? (
              <>
                {violationRows.slice(0, 10).map((row) => <ConditionRow key={row.key} title={row.title} status={row.status} description={row.description || row.source} dateLabel={`${row.source}; issued ${displayDate(row.date)}`} />)}
                {violationRows.length > 10 && <details className="remaining-records"><summary>View {(violationRows.length - 10).toLocaleString()} more DOB enforcement records</summary>{violationRows.slice(10).map((row) => <ConditionRow key={row.key} title={row.title} status={row.status} description={row.description || row.source} dateLabel={`${row.source}; issued ${displayDate(row.date)}`} />)}</details>}
              </>
            ) : <p className="empty-subsection">No DOB violation or summons rows were returned.</p>}
            <div className="search-source-links">
              <SourceLink href={records.sourceLinks.legacyViolations}>Older DOB violations</SourceLink>
              <SourceLink href={records.sourceLinks.safetyViolations}>DOB NOW safety violations</SourceLink>
              <SourceLink href={records.sourceLinks.ecbViolations}>OATH/ECB summonses</SourceLink>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function SourceStatusPanel({ sources }: { sources: Record<string, SourceStatus> }) {
  const entries = Object.entries(sources);
  if (!entries.length) return null;

  return (
    <section className="source-status-panel" aria-label="Public data source status">
      <div className="source-status-heading"><Database size={15} /> Source retrieval status</div>
      <div className="source-status-grid">
        {entries.map(([key, source]) => {
          const isOk = source.status === "retrieved";
          const isError = source.status === "unavailable";
          const description = isOk
            ? `${source.recordCount.toLocaleString()} rows retrieved${source.truncated ? "; query cap reached" : ""} — dataset ${source.id}`
            : isError
              ? `${source.error ?? "Source request unavailable"} — dataset ${source.id}`
              : `Not queried for this result — dataset ${source.id}`;
          return (
            <div className="source-status-item" key={key}>
              <div className="source-status-copy">
                <strong>{source.title}</strong>
                <span>{description}</span>
              </div>
              <span className={`source-status-state${isOk ? " is-ok" : isError ? " is-error" : ""}`}>
                {isOk ? "Retrieved" : isError ? "Unavailable" : "Not searched"}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const regionLabels: Record<SearchRegion, string> = {
  all: "Automatic area detection",
  nyc: "New York City",
  yonkers: "Yonkers",
  new_jersey: "New Jersey",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; region?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 220) : "";
  const region: SearchRegion = params.region && Object.hasOwn(regionLabels, params.region)
    ? (params.region as SearchRegion)
    : "all";

  let result: Awaited<ReturnType<typeof runPropertySearch>> | null = null;
  let searchError: string | null = null;
  if (query.length >= 3) {
    try {
      result = await runPropertySearch(query, region);
    } catch (error) {
      searchError = getSearchErrorMessage(error);
    }
  }

  const sources = result && "sources" in result && result.sources ? result.sources as Record<string, SourceStatus> : {};
  const properties = result?.results ?? [];
  const limitations = result && "limitations" in result ? result.limitations ?? [] : [];

  return (
    <>
      <SiteHeader />
      <main className="subpage-main search-page-main">
        <div className="page-shell subpage-shell search-page-shell">
          <div className="search-page-trail">
            <Link href="/"><ArrowLeft size={14} /> Ownr home</Link>
            <span>Building search</span>
          </div>
          <div className="search-page-heading">
            <div className="search-page-heading-copy">
              <p className="plain-label">{regionLabels[region]}</p>
              <h1>{query ? `Records for ${query}` : "Search a building"}</h1>
              <p>{region === "nyc" || region === "all"
                ? "Review NYC housing complaints, code violations, and Department of Buildings records."
                : `The address is in ${regionLabels[region]}. Ownr address matching is available, but building-condition records for this area are not connected yet.`}</p>
            </div>
            <span className={`coverage-stamp${region === "nyc" || region === "all" ? " is-live" : " is-pending"}`}>
              {region === "nyc" || region === "all" ? "NYC records connected" : "Address located · records pending"}
            </span>
          </div>
          <div className="search-again-panel">
            <SearchForm initialQuery={query} initialRegion={region} compact />
          </div>

          {searchError && <UnavailableMessage message={searchError} sourceLinks={{ "NYC HPD Online": "https://hpdonline.nyc.gov/hpdonline/", "NYC Open Data": "https://data.cityofnewyork.us/" }} />}

          {!query && (
            <section className="no-property-results">
              <h2>Enter an address to review its public record.</h2>
              <p>Use the search field above. Include the borough or ZIP code when possible. The lookup checks HPD housing-condition records and supplemental DOB records where the property can be matched reliably.</p>
            </section>
          )}

          {result?.status === "not_connected" && (
            <UnavailableMessage message={result.message ?? "This jurisdiction is not connected yet."} sourceLinks={result.sourceLinks} />
          )}

          {result?.status === "invalid_query" && (
            <UnavailableMessage message={result.message ?? "Enter a NYC street address with a house number and street name."} sourceLinks={{ "HPD building index": "https://data.cityofnewyork.us/d/kj4p-ruqc", hpdOnline: "https://hpdonline.nyc.gov/hpdonline/" }} />
          )}

          {result?.status === "success" && (
            <>
              <section className="live-search-status">
                <div><CheckCircle2 size={17} /> NYC public building-condition records checked</div>
                <p>Ownr checks HPD housing-maintenance records and supplemental Department of Buildings complaints, civil penalties, safety violations, and OATH/ECB summonses. Each agency record type is kept separate because its definitions and status meanings differ. ECB summonses are matched only by the searched building's HPD-linked BIN; respondent addresses are never treated as the building address. These are live public-source lookups, not a complete building inspection or a guarantee of current conditions.</p>
              </section>

              {result.message && (
                <section className="region-coverage-notice">
                  <div><CircleAlert size={17} /> Partial regional coverage</div>
                  <p>{result.message} Only NYC is currently connected to live search. Yonkers and New Jersey are still in development.</p>
                </section>
              )}

              <div className="results-count-line">
                <strong>{properties.length.toLocaleString()} matching HPD building{properties.length === 1 ? "" : "s"}</strong>
                <span>{result.truncated ? "A source query cap was reached; additional records may exist." : sources.buildings?.status === "unavailable" ? "Address matched from daily condition records; building index unavailable" : "Address match against HPD's building-jurisdiction index"}</span>
              </div>

              {properties.length > 0 ? (
                <div className="property-results-list">
                  {properties.map((property) => (
                    <PropertyResult key={property.id} property={property} observedAt={result.observedAt} sourceStatuses={sources} />
                  ))}
                </div>
              ) : (
                <section className="no-property-results">
                  {sources.violations?.status === "unavailable" && sources.complaints?.status === "unavailable" ? (
                    <>
                      <h2>Ownr could not retrieve the condition history.</h2>
                      <p>Both HPD condition sources were unavailable for this request. This is an incomplete search, not a finding that the building has no complaints or violations. Try again or check HPD Online directly.</p>
                    </>
                  ) : sources.violations?.status === "unavailable" || sources.complaints?.status === "unavailable" ? (
                    <>
                      <h2>This search is incomplete.</h2>
                      <p>At least one HPD condition source was unavailable. The source that responded returned no linked property record, but the unavailable source may contain relevant history. Try again or check HPD Online directly.</p>
                    </>
                  ) : (
                    <>
                      <h2>No matching HPD building record was returned.</h2>
                      <p>This does not establish that the property does not exist or has no housing history. DOB records, when returned below, are shown separately and are not a substitute for an HPD building match. The HPD Buildings Subject to HPD Jurisdiction index is not a directory of every NYC building and is updated monthly.</p>
                    </>
                  )}
                  <SourceLink href="https://hpdonline.nyc.gov/hpdonline/">Open HPD Online</SourceLink>
                </section>
              )}

              <DobAgencyHistory records={result.dob} />

              <SourceStatusPanel sources={sources} />

              {limitations.length > 0 && (
                <section className="search-disclosures">
                  <h3>How to interpret these records</h3>
                  <ul>{limitations.map((item) => <li key={item}>{item}</li>)}</ul>
                  <div className="search-source-links">
                    <SourceLink href="https://data.cityofnewyork.us/d/kj4p-ruqc">HPD building index</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/wvxf-dwi5">HPD violations</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/ygpa-z7cr">HPD complaints</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/eabe-havv">DOB complaints</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/3h2n-5cm9">DOB violations</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/855j-jady">DOB safety violations</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/6bgk-3dad">DOB ECB violations</SourceLink>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
