import Link from "next/link";
import type { ReactNode } from "react";
import type { NycHpdProperty } from "@/lib/jurisdictions/nyc/hpd.mjs";
import { explainHpdComplaintStatus, explainHpdCurrentStatus, explainHpdRentImpairing, explainHpdViolationClass, humanizeAgencyText, simplifyDobRecordStatus, summarizeDobRecord, summarizeHpdComplaintCategory, summarizeHpdViolation } from "@/lib/jurisdictions/nyc/plain-language.mjs";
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

function displayStreetAddress(value: string | null | undefined) {
  if (!value) return "Address not provided";
  return value.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_match, prefix, letter) => `${prefix}${letter.toUpperCase()}`);
}

function displayBorough(value: string | null | undefined) {
  const key = value?.trim().toUpperCase() ?? "";
  const labels: Record<string, string> = {
    "1": "Manhattan",
    "2": "Bronx",
    "3": "Brooklyn",
    "4": "Queens",
    "5": "Staten Island",
    BRONX: "Bronx",
    "THE BRONX": "Bronx",
    MANHATTAN: "Manhattan",
    BROOKLYN: "Brooklyn",
    KINGS: "Brooklyn",
    QUEENS: "Queens",
    "STATEN ISLAND": "Staten Island",
    RICHMOND: "Staten Island",
  };
  if (key === "NYC BOROUGH NOT STATED" || key === "BOROUGH NOT CONFIRMED") return "Borough not confirmed";
  return labels[key] ?? (value ? displayStreetAddress(value) : "Borough not confirmed");
}

function propertyLocationText(property: NycHpdProperty) {
  const borough = displayBorough(property.borough);
  const postcode = property.zip ? ` ${property.zip}` : "";
  return borough === "Borough not confirmed"
    ? `New York City · borough not confirmed${postcode}`
    : `${borough}, NY${postcode}`;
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
  context,
  officialText,
  dateLabel,
  apartment,
  severity,
  tag,
}: {
  title: string;
  status: string;
  description?: string | null;
  context?: string | null;
  officialText?: string | null;
  dateLabel: string;
  apartment?: string | null;
  severity?: "open" | "closed" | "hazard";
  tag?: string | null;
}) {
  const showOfficialText = Boolean(officialText?.trim() && officialText.trim() !== description?.trim());
  return (
    <div className="condition-row">
      <div className="condition-row-top">
        <div className="condition-row-labels"><strong>{title}</strong>{tag && <span className="condition-record-tag">{tag}</span>}</div>
        <span className={`condition-status${severity === "open" || severity === "hazard" ? " is-open" : ""}${severity === "hazard" ? " is-hazard" : ""}`}>
          {status}
        </span>
      </div>
      {(description || context) && (
        <div className="condition-row-explanation">
          <p className="condition-row-summary">{[description, context].filter((part): part is string => Boolean(part?.trim())).join(" ")}</p>
        </div>
      )}
      {showOfficialText && (
        <details className="official-record-wording">
          <summary>See original agency record</summary>
          <p>{officialText}</p>
        </details>
      )}
      <span className="condition-date">{dateLabel}{apartment ? ` · Apartment ${apartment}` : ""}</span>
    </div>
  );
}

type HpdComplaintGroup = ReturnType<typeof groupComplaintProblems>[number];

function HpdViolationRow({ violation }: { violation: NycHpdProperty["violations"][number] }) {
  const title = violation.classCode ? `Housing-code violation — Class ${violation.classCode}` : "Housing-code violation";
  const status = violation.status === "Open"
    ? "HPD still lists this as open"
    : violation.status === "Closed" ? "HPD marked this closed" : "Status not provided";
  return (
    <ConditionRow
      title={title}
      status={status}
      severity={violation.status === "Open" && ["B", "C"].includes(violation.classCode ?? "") ? "hazard" : violation.status === "Open" ? "open" : "closed"}
      description={summarizeHpdViolation(violation.description)}
      context={[explainHpdViolationClass(violation.classCode, violation.description === "HPD violation record" ? "" : violation.description), explainHpdCurrentStatus(violation.currentStatus), violation.rentImpairing ? explainHpdRentImpairing() : null].filter(Boolean).join(" ")}
      officialText={[violation.id ? `HPD violation ID: ${violation.id}` : null, violation.description].filter(Boolean).join(" · ")}
      dateLabel={`Inspection date: ${displayDate(violation.inspectionDate)}`}
      apartment={violation.apartment}
      tag={violation.rentImpairing ? "Serious safety flag" : null}
    />
  );
}

function HpdComplaintRow({ complaint }: { complaint: HpdComplaintGroup }) {
  const outcome = explainHpdComplaintStatus([...complaint.statuses], [...complaint.descriptions]);
  return (
    <ConditionRow
      title={[...complaint.categories].map(summarizeHpdComplaintCategory).join("; ") || "Reported housing problem"}
      status={outcome.status}
      description={outcome.summary}
      officialText={[complaint.complaintId ? `HPD complaint ID: ${complaint.complaintId}` : null, ...complaint.categories, ...complaint.statuses, ...complaint.descriptions].filter(Boolean).join(" · ")}
      dateLabel={`Reported to HPD: ${displayDate(complaint.receivedDate)}`}
      apartment={[...complaint.apartments].join(", ") || null}
    />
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
        <span className="property-borough"><MapPin size={13} /> {displayBorough(property.borough)}</span>
      </div>
      <div className="property-result-heading">
        <div>
          <h2>{displayStreetAddress(property.address)}</h2>
          <p>{propertyLocationText(property)}</p>
        </div>
      </div>

      <section className="result-subsection condition-history-section">
        <div className="result-subsection-heading">
          <h3>Complaints &amp; violations</h3>

        </div>
        <div className="condition-counts renter-condition-counts">
          <div><strong>{violationDataAvailable ? counts.openViolations.toLocaleString() : "—"}</strong><span>Violations still open</span></div>
          <div className={violationDataAvailable && counts.openClassBViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationDataAvailable ? counts.openClassBViolations.toLocaleString() : "—"}</strong><span>Hazardous (Class B)</span>
          </div>
          <div className={violationDataAvailable && counts.openClassCViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationDataAvailable ? counts.openClassCViolations.toLocaleString() : "—"}</strong><span>Immediately hazardous (Class C)</span>
          </div>
          <div className={violationDataAvailable && counts.openRentImpairingViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationDataAvailable ? counts.openRentImpairingViolations.toLocaleString() : "—"}</strong><span>Serious safety flags</span>
          </div>
          <div><strong>{complaintDataAvailable ? counts.complaints.toLocaleString() : "—"}</strong><span>Complaint reports</span></div>
          <div><strong>{complaintDataAvailable ? counts.complaintProblems.toLocaleString() : "—"}</strong><span>Problems reported</span></div>
        </div>
        <p className="plain-record-explainer">A complaint is something a person reported to NYC’s housing agency (HPD). A violation is a formal notice HPD issued after an inspection. One report can include several problems. “Open” or “closed” describes the agency’s record, not a new inspection today.</p>
        {violationDataAvailable && openHighHazardCount > 0 && (
          <div className="hazard-notice" role="note">
            <AlertTriangle size={17} />
            <p>
              HPD still lists {openHighHazardCount} Class B or Class C violation{openHighHazardCount === 1 ? "" : "s"} as open for this building.
              {counts.openRentImpairingViolations > 0 ? ` ${counts.openRentImpairingViolations} are also marked as a serious risk by HPD.` : ""}
              The records do not confirm whether the problem is still present today. Ask the property manager about each item.
            </p>
          </div>
        )}

        <div className="condition-columns">
          <div className="condition-list">
            <h4><FileWarning size={15} /> Housing-code violations</h4>
            {!violationDataAvailable ? (
              <p className="empty-subsection">HPD's violations dataset could not be retrieved. This is unknown, not zero. Check the source status below.</p>
            ) : violations.length > 0 ? (
              <>
                {visibleViolations.map((violation) => (
                  <HpdViolationRow key={violation.id ?? `${violation.description}-${violation.inspectionDate}`} violation={violation} />
                ))}
                {violations.length > visibleViolations.length && (
                  <details className="remaining-records">
                    <summary>View { (violations.length - visibleViolations.length).toLocaleString() } more violation records</summary>
                    {violations.slice(visibleViolations.length).map((violation) => (
                      <HpdViolationRow key={violation.id ?? `${violation.description}-${violation.inspectionDate}`} violation={violation} />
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
            <h4><CircleAlert size={15} /> Housing complaints</h4>
            {!complaintDataAvailable ? (
              <p className="empty-subsection">HPD's complaints dataset could not be retrieved. This is unknown, not zero. Check the source status below.</p>
            ) : complaintGroups.length > 0 ? (
              <>
                {visibleComplaints.map((complaint) => (
                  <HpdComplaintRow key={complaint.key} complaint={complaint} />
                ))}
                {complaintGroups.length > visibleComplaints.length && (
                  <details className="remaining-records">
                    <summary>View {(complaintGroups.length - visibleComplaints.length).toLocaleString()} more complaints</summary>
                    {complaintGroups.slice(visibleComplaints.length).map((complaint) => (
                      <HpdComplaintRow key={complaint.key} complaint={complaint} />
                    ))}
                  </details>
                )}
                <p className="more-records-note">
                  Showing {visibleComplaints.length} of {complaintGroups.length.toLocaleString()} reports, covering {counts.complaintProblems.toLocaleString()} reported problems.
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
          These are historical agency records, not a current inspection. A closed record does not guarantee the problem cannot return. Ask the property manager about unresolved items and check the original record before deciding.
        </p>
        <details className="plain-language-key">
          <summary>What do the HPD classes mean?</summary>
          <ul>
            <li><strong>Class A:</strong> HPD considers this non-hazardous. The usual correction period is 90 days.</li>
            <li><strong>Class B:</strong> HPD considers this hazardous. The usual correction period is 30 days.</li>
            <li><strong>Class C:</strong> HPD considers this immediately hazardous. The deadline depends on the condition: 21 days for some issues, 14 days for self-closing doors, immediately for heat or hot water, and 24 hours for most other Class C issues.</li>
            <li><strong>Class I:</strong> An HPD order or information notice, not a standard A/B/C repair violation. Some Class I records are orders to repair or repair/vacate. If it is a vacate order, people may not stay in the affected space until HPD lifts it.</li>
            <li><strong>Open:</strong> HPD still lists the record as open. It does not prove the problem is still present.</li>
            <li><strong>Closed:</strong> HPD marked the record closed. That may follow an inspection or an owner's correction certification; it does not guarantee the problem cannot return.</li>
            <li><strong>Serious safety flag:</strong> HPD marks certain violations as serious fire hazards or serious threats to life, health, or safety. The flag alone does not prove today's condition or give a tenant permission to stop paying rent.</li>
          </ul>
          <SourceLink href="https://www.nyc.gov/site/hpd/services-and-information/clear-violations.page">HPD's explanation of violation classes</SourceLink>
          <SourceLink href="https://www.nyc.gov/site/hpd/services-and-information/penalties-and-fees.page">HPD correction deadlines</SourceLink>
          <SourceLink href="https://www.nyc.gov/site/hpd/services-and-information/orders.page">HPD orders and vacate orders</SourceLink>
        </details>
      </section>

      <details className="secondary-property-details">
        <summary>Building and parcel details</summary>
        <div className="property-facts-grid">
          <div><span>HPD building record ID</span><strong>{property.buildingId}</strong></div>
          <div><span>Tax parcel ID (BBL)</span><strong>{property.bbl ?? "Not provided"}</strong></div>
          <div><span>Building ID (BIN)</span><strong>{property.bin ?? "Not provided"}</strong></div>
          <div><span>Tax block / lot</span><strong>{property.block ?? "—"} / {property.lot ?? "—"}</strong></div>
          <div><span>Community district</span><strong>{property.communityBoard ?? "Not provided"}</strong></div>
          <div><span>DOB building-type code</span><strong>{property.buildingProfile.dobBuildingClass ?? "Not provided"}</strong></div>
          <div><span>Floors listed by HPD</span><strong>{property.buildingProfile.legalStories ?? "Not provided"}</strong></div>
          <div><span>Class A residential units</span><strong>{property.buildingProfile.legalClassAUnits ?? "Not provided"}</strong></div>
          <div><span>Class B rooming-house rooms</span><strong>{property.buildingProfile.legalClassBUnits ?? "Not provided"}</strong></div>
          <div><span>HPD management-program code</span><strong>{property.buildingProfile.managementProgram ?? "Not stated"}</strong></div>
          <div><span>Current status in HPD records</span><strong>{humanizeAgencyText(property.buildingProfile.recordStatus)}</strong></div>
        </div>
        <p className="evidence-caveat">BBL and BIN are city identification numbers for the tax parcel and building. The codes above are government record fields, not a full inspection or apartment-by-apartment description.</p>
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
      title: "DOB civil penalty",
      status: row.dispositionDate ? "A later agency action is listed" : "No later action date is shown",
      description: summarizeDobRecord([row.violationType, row.description, row.dispositionComments].filter(Boolean).join(" · ")),
      context: "This is a Department of Buildings enforcement record. It is separate from an HPD housing-code violation.",
      officialText: [row.violationNumber ? `DOB violation number: ${row.violationNumber}` : null, row.violationType, row.description, row.dispositionComments].filter(Boolean).join(" · "),
      date: row.issueDate,
      source: "DOB BIS civil penalty",
    })),
    ...records.safetyViolations.map((row) => ({
      key: `safety-${row.id ?? row.issueDate}`,
      title: "DOB safety violation",
      status: simplifyDobRecordStatus(row.status),
      description: summarizeDobRecord([row.violationType, row.remarks, row.deviceType ? `Device: ${row.deviceType}` : null].filter(Boolean).join(" · ")),
      context: "This is a Department of Buildings safety record, not an HPD housing-code violation.",
      officialText: [row.violationNumber ? `DOB violation number: ${row.violationNumber}` : null, row.violationType, row.remarks, row.deviceType ? `Device: ${row.deviceType}` : null].filter(Boolean).join(" · "),
      date: row.issueDate,
      source: "DOB NOW",
    })),
    ...records.ecbViolations.map((row) => ({
      key: `ecb-${row.id ?? row.issueDate}`,
      title: "City building-code summons",
      status: simplifyDobRecordStatus(row.status),
      description: summarizeDobRecord([row.severity ? `Severity: ${row.severity}` : null, row.violationType, row.dobViolationNumber ? `DOB violation #${row.dobViolationNumber}` : null].filter(Boolean).join(" · ")),
      context: "A summons is an enforcement notice. It is separate from an HPD housing-code violation.",
      officialText: [row.violationNumber ? `Summons number: ${row.violationNumber}` : null, row.severity ? `Severity: ${row.severity}` : null, row.violationType, row.dobViolationNumber ? `DOB violation number: ${row.dobViolationNumber}` : null].filter(Boolean).join(" · "),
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
        <h3>City building department records (DOB)</h3>
      </div>
      <p className="evidence-caveat">These records come from NYC’s Department of Buildings (DOB). A complaint is a report. A fine, safety violation, or summons is an enforcement action. These are separate from housing-code records.</p>
      {allUnavailable ? (
        <p className="empty-subsection">NYC DOB sources could not be retrieved for this search. This is unknown, not zero. Review HPD records above and retry later.</p>
      ) : !hasAnyRows && hasUnavailableSource ? (
        <p className="empty-subsection">Some DOB sources could not be retrieved, and the sources that responded returned no matching rows. This is an incomplete search, not a finding that the building has no DOB history. Review each source status below and retry later.</p>
      ) : !hasAnyRows ? (
        <p className="empty-subsection">No matching rows were returned from the DOB datasets that were queried. This does not establish that no other building or agency records exist.</p>
      ) : (
        <div className="condition-columns">
          <div className="condition-list complaint-list">
            <h4><CircleAlert size={15} /> Reports to the building department</h4>
            {records.complaints.length ? (
              <>
                {complaintRows.map((row) => (
                  <ConditionRow
                    key={row.id ?? `${row.dateEntered}-${row.category}`}
                    title="DOB complaint received"
                    status={simplifyDobRecordStatus(row.status)}
                    description={[row.inspectionDate ? `The building department inspected the property on ${displayDate(row.inspectionDate)}.` : null, row.dispositionDate ? `The department recorded a later decision on ${displayDate(row.dispositionDate)}.` : null].filter(Boolean).join(" ") || "Someone reported a possible building problem. A complaint is a report, not proof that the department confirmed a violation."}
                    context="DOB complaints are separate from HPD housing complaints."
                    officialText={[row.id ? `DOB complaint ID: ${row.id}` : null, row.category ? `Category code: ${row.category}` : null, row.status ? `Status: ${row.status}` : null, row.dispositionCode ? `Disposition code: ${row.dispositionCode}` : null].filter(Boolean).join(" · ")}
                    dateLabel={`Report received ${displayDate(row.dateEntered)}${row.unit ? ` · Unit ${row.unit}` : ""}`}
                  />
                ))}
                {records.complaints.length > complaintRows.length && <details className="remaining-records"><summary>View {(records.complaints.length - complaintRows.length).toLocaleString()} more DOB complaint records</summary>{records.complaints.slice(complaintRows.length).map((row) => <ConditionRow key={row.id ?? `${row.dateEntered}-${row.category}`} title="DOB complaint received" status={simplifyDobRecordStatus(row.status)} description={[row.inspectionDate ? `The building department inspected the property on ${displayDate(row.inspectionDate)}.` : null, row.dispositionDate ? `The department recorded a later decision on ${displayDate(row.dispositionDate)}.` : null].filter(Boolean).join(" ") || "Someone reported a possible building problem. A complaint is a report, not proof that the department confirmed a violation."} context="DOB complaints are separate from HPD housing complaints." officialText={[row.id ? `DOB complaint ID: ${row.id}` : null, row.category ? `Category code: ${row.category}` : null, row.status ? `Status: ${row.status}` : null, row.dispositionCode ? `Disposition code: ${row.dispositionCode}` : null].filter(Boolean).join(" · ")} dateLabel={`Reported ${displayDate(row.dateEntered)}${row.unit ? ` · Unit ${row.unit}` : ""}`} />)}</details>}
              </>
            ) : <p className="empty-subsection">No DOB complaint rows were returned.</p>}
            <SourceLink href={complaintLinks}>Open DOB complaints dataset</SourceLink>
          </div>
          <div className="condition-list">
            <h4><FileWarning size={15} /> DOB violations and summonses</h4>
            {violationRows.length ? (
              <>
                {violationRows.slice(0, 10).map((row) => <ConditionRow key={row.key} title={row.title} status={row.status} description={row.description || "The agency recorded an enforcement item for this building."} context={row.context} officialText={row.officialText} dateLabel={`${row.source}; date issued ${displayDate(row.date)}`} />)}
                {violationRows.length > 10 && <details className="remaining-records"><summary>View {(violationRows.length - 10).toLocaleString()} more DOB enforcement records</summary>{violationRows.slice(10).map((row) => <ConditionRow key={row.key} title={row.title} status={row.status} description={row.description || "The agency recorded an enforcement item for this building."} context={row.context} officialText={row.officialText} dateLabel={`${row.source}; date issued ${displayDate(row.date)}`} />)}</details>}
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
    <details className="source-status-panel">
      <summary><Database size={15} /> How the records were checked</summary>
      <div className="source-status-grid">
        {entries.map(([key, source]) => {
          const isOk = source.status === "retrieved";
          const isError = source.status === "unavailable";
          const sourceNames: Record<string, string> = {
            buildings: "HPD building directory",
            violations: "HPD violation records",
            complaints: "HPD complaint reports",
          };
          const visitorTitle = sourceNames[key] ?? source.title;
          const description = isOk
            ? `${source.recordCount.toLocaleString()} records checked${source.truncated ? ". The source limit was reached, so more records may exist." : "."}`
            : isError
              ? "The public agency data service could not be reached for this check."
              : "This source was not needed for this particular address match.";
          return (
            <div className="source-status-item" key={key}>
              <div className="source-status-copy">
                <strong>{visitorTitle}</strong>
                <span>{description}</span>
                {isError && source.error && (
                  <details className="source-technical-detail">
                    <summary>Technical details</summary>
                    <span>{source.error} · Source ID: {source.id}</span>
                  </details>
                )}
              </div>
              <span className={`source-status-state${isOk ? " is-ok" : isError ? " is-error" : ""}`}>
                {isOk ? "Checked" : isError ? "Not available" : "Not checked"}
              </span>
            </div>
          );
        })}
      </div>
    </details>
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
              <h1>{query ? `Records for ${properties.length === 1 ? `${displayStreetAddress(properties[0].address)}, ${propertyLocationText(properties[0])}` : query}` : "Search a building"}</h1>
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
