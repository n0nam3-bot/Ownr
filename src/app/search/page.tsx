import Link from "next/link";
import type { ReactNode } from "react";
import type { NycHpdProperty } from "@/lib/jurisdictions/nyc/hpd.mjs";
import { explainHpdComplaintStatus, explainHpdCurrentStatus, explainHpdRentImpairing, explainHpdViolationClass, humanizeAgencyText, simplifyDobRecordStatus, summarizeHpdComplaintCategory, summarizeHpdViolation } from "@/lib/jurisdictions/nyc/plain-language.mjs";
import type { NycDobSearchResult } from "@/lib/jurisdictions/nyc/dob.mjs";
import type { NycDobPropertyRecordsResult, NycDobPropertySourceStatus } from "@/lib/jurisdictions/nyc/dob-property-records.mjs";
import type { NycPlutoSearchResult } from "@/lib/jurisdictions/nyc/pluto.mjs";
import { describeNysPropertyClass } from "@/lib/property-classification.mjs";
import type { searchYonkersParcelAddress } from "@/lib/jurisdictions/yonkers/parcels.mjs";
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
import { HistoryPager, type HistoryPagerRecord } from "@/components/history-pager";
import { SearchForm } from "@/components/search-form";
import { runPropertySearch, getSearchErrorMessage, type SearchRegion } from "@/lib/search/service";
import { formatPublicDate, formatPublicDateTime, publicDateTimestamp } from "@/lib/date-format.mjs";
export const dynamic = "force-dynamic";

type SourceStatus = {
  id: string;
  title: string;
  status: string;
  recordCount: number;
  loadedCount?: number;
  countKnown?: boolean;
  truncated?: boolean;
  error: string | null;
};

function displayDate(value: string | null | undefined) {
  return formatPublicDate(value, value ? "Date unavailable" : "Date not provided");
}

function displayDateTime(value: string) {
  return formatPublicDateTime(value, "Date unavailable");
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
type SearchResultAddress = {
  address: string;
  borough?: string | null;
  zip?: string | null;
};

function propertyLocationText(property: SearchResultAddress, region: SearchRegion) {
  const postcode = property.zip ? ` ${property.zip}` : "";
  if (region === "yonkers") return `Yonkers, NY${postcode}`;
  const borough = displayBorough(property.borough);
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
    if (problem.receivedDate && (!group.receivedDate || publicDateTimestamp(problem.receivedDate) > publicDateTimestamp(group.receivedDate))) {
      group.receivedDate = problem.receivedDate;
    }
    const category = [problem.majorCategory, problem.minorCategory].filter(Boolean).join(" / ");
    if (category) group.categories.add(category);
    if (problem.problemStatus) group.statuses.add(problem.problemStatus);
    if (problem.statusDescription) group.descriptions.add(problem.statusDescription);
    if (problem.apartment) group.apartments.add(problem.apartment);
  }
  return [...groups.values()].sort((left, right) =>
    publicDateTimestamp(right.receivedDate) - publicDateTimestamp(left.receivedDate),
  );
}
// The Yonkers connector returns one result shape with a union-valued status field.
// Do not Extract on that shape: Extract<..., { status: "partial" }> resolves to never.
type YonkersParcelResult = Awaited<ReturnType<typeof searchYonkersParcelAddress>>;

function describeYonkersClass(parcel: YonkersParcelResult["results"][number]) {
  const label = describeNysPropertyClass(parcel.propertyClass) ?? parcel.propertyClassLabel;
  if (label && parcel.propertyClass) return `${label} · class ${parcel.propertyClass}`;
  return parcel.propertyClass ? `Class code ${parcel.propertyClass}` : "Not provided";
}
function YonkersParcelResults({ result }: { result: YonkersParcelResult }) {
  return (
    <div className="yonkers-search-results">
      <section className="live-search-status">
        <div><CheckCircle2 size={17} /> Yonkers parcel lookup checked</div>
        <p>Westchester County matched this address to {result.results.length} tax parcel{result.results.length === 1 ? "" : "s"}. This verifies the parcel reference, not the building's condition history.</p>
      </section>
      <section className="property-result-card yonkers-parcel-card" aria-label="Yonkers parcel information">
        <div className="property-result-topline">
          <span className="property-source-tag"><Database size={13} /> Westchester County parcel record</span>
          <span className="property-borough"><MapPin size={13} /> Yonkers, NY</span>
        </div>
        {result.results.map((parcel) => (
          <article className="yonkers-parcel-item" key={parcel.id}>
            <div className="property-result-heading">
              <div>
                <h2>{displayStreetAddress(parcel.address)}</h2>
                <p>{[parcel.city, "NY", parcel.zip].filter(Boolean).join(" ")}</p>
              </div>
            </div>
            <div className="property-facts-grid yonkers-parcel-facts">
              <div><span>Tax parcel number</span><strong>{parcel.parcelId}</strong></div>
              {parcel.propertyClass && <div><span>Property assessment category</span><strong>{describeYonkersClass(parcel)}</strong></div>}
              <div><span>Municipality</span><strong>{parcel.municipality}</strong></div>
              {parcel.apartment && <div><span>Unit / apartment</span><strong>{parcel.apartment}</strong></div>}
            </div>
          </article>
        ))}
        {result.truncated && <p className="dob-results-limit-note">The parcel service returned its result limit. More than one parcel may be associated with this address.</p>}
        <p className="evidence-caveat">County parcel information is for general reference. Parcel boundaries and attributes are not a survey, deed, or title determination.</p>
        <div className="yonkers-source-actions"><SourceLink href={result.sourceLinks.parcelMap}>Westchester County parcel map</SourceLink><SourceLink href={result.sourceLinks.propertyViewer}>Yonkers property assessment viewer</SourceLink><SourceLink href={result.sourceLinks.propertyClassGuide}>How New York property classes work</SourceLink></div>
      </section>
      <section className="yonkers-condition-access" aria-label="Yonkers building-condition records">
        <div className="result-subsection-heading"><h3>Building complaints and violations</h3></div>
        <p>The City publishes building complaints and violations through CitySquared. Ownr cannot yet retrieve the full address history directly, so these records open in the City's system.</p>
        <div className="yonkers-source-actions">
          <SourceLink href={result.sourceLinks.citySquared}>Open CitySquared building records</SourceLink>
          <SourceLink href={result.sourceLinks.violationsRegistry}>Registry information and update notes</SourceLink>
          <SourceLink href={result.sourceLinks.housingComplaintForm}>File a new housing complaint</SourceLink>
        </div>
        <p className="evidence-caveat">The City says its registry is usually updated weekly; inspection details may take up to 21 business days to appear. No records displayed in Ownr does not mean the building has no history.</p>
        <details className="plain-language-key">
          <summary>Why these records open on the City's website</summary>
          <p>Yonkers publishes its Building Violations Registry through CitySquared, but a documented public data endpoint for address-by-address history could not be verified. Ownr links to the official system rather than copying incomplete or outdated lists into a property report.</p>
          <SourceLink href={result.sourceLinks.housingBuildings}>Yonkers Housing &amp; Buildings department</SourceLink>
        </details>
      </section>
    </div>
  );
}
function NycPropertyContext({ result }: { result: NycPlutoSearchResult | null | undefined }) {
  if (!result) return null;
  if (result.status === "source_unavailable") {
    return (
      <section className="property-context-panel" aria-label="NYC property classification">
        <div className="result-subsection-heading"><h3>Property type and parcel context</h3></div>
        <p className="source-warning-inline">NYC tax-lot classification could not be retrieved. HPD and DOB condition searches are separate and may still return records.</p>
        <SourceLink href={result.sourceUrl}>NYC PLUTO property dataset</SourceLink>
      </section>
    );
  }
  if (result.status === "locality_required") {
    return (
      <section className="property-context-panel" aria-label="NYC property classification">
        <div className="result-subsection-heading"><h3>Property type and parcel context</h3></div>
        <p className="empty-subsection">Add the borough (Manhattan, Bronx, Brooklyn, Queens, or Staten Island) or a five-digit ZIP code to match the correct NYC tax lot. DOB and HPD condition searches are reported separately.</p>
        <SourceLink href={result.sourceUrl}>NYC PLUTO property dataset</SourceLink>
      </section>
    );
  }
  if (!result.results.length) {
    return (
      <section className="property-context-panel" aria-label="NYC property classification">
        <div className="result-subsection-heading"><h3>Property type and parcel context</h3></div>
        <p className="empty-subsection">No matching PLUTO tax-lot profile was returned. This does not mean the address or property does not exist, and it does not affect the separate DOB address search.</p>
        <SourceLink href={result.sourceUrl}>NYC PLUTO property dataset</SourceLink>
      </section>
    );
  }
  return (
    <section className="property-context-panel" aria-label="NYC property classification">
      <div className="result-subsection-heading">
        <h3>Property type and parcel context</h3>
        <span>{result.results.length} tax lot{result.results.length === 1 ? "" : "s"} returned</span>
      </div>
      <p className="plain-record-explainer">This helps identify houses, apartment buildings, mixed-use properties and business premises. It is assessment/land-use context—not a business directory, current occupancy record, or condition inspection.</p>
      <div className="property-results-list">
        {result.results.map((property) => (
          <article className="property-result-card property-context-card" key={property.id}>
            <div className="property-result-topline">
              <span className="property-source-tag"><Database size={13} /> NYC Department of City Planning · PLUTO</span>
              <span className="property-borough"><MapPin size={13} /> {property.borough}</span>
            </div>
            <div className="property-result-heading">
              <div><h4>{displayStreetAddress(property.address)}</h4><p>{property.borough}, NY{property.zip ? ` ${property.zip}` : ""}</p></div>
            </div>
            <div className="property-facts-grid">
              <div><span>Tax-lot land-use category</span><strong>{property.landUseLabel}</strong></div>
              <div><span>NYC building class</span><strong>{property.buildingClass ?? "Not provided"}</strong></div>
              <div><span>Tax class</span><strong>{property.taxClass ?? "Not provided"}</strong></div>
              <div><span>Tax block / lot</span><strong>{property.block ?? "—"} / {property.lot ?? "—"}</strong></div>
              <div><span>Residential units on tax lot</span><strong>{property.residentialUnits === null ? "Not provided" : property.residentialUnits.toLocaleString()}</strong></div>
              <div><span>Total units on tax lot</span><strong>{property.totalUnits === null ? "Not provided" : property.totalUnits.toLocaleString()}</strong></div>
              <div><span>Reported year built</span><strong>{property.yearBuilt ?? "Not provided"}</strong></div>
              <div><span>Buildings on tax lot</span><strong>{property.buildingCount ?? "Not provided"}</strong></div>
              <div><span>Floors (tallest building)</span><strong>{property.floors ?? "Not provided"}</strong></div>
              <div><span>BBL</span><strong>{property.bbl ?? "Not provided"}</strong></div>
            </div>
          </article>
        ))}
      </div>
      {result.source.truncated && <p className="dob-results-limit-note">The PLUTO result limit was reached. Additional tax lots may match; the profile is incomplete.</p>}
      <p className="evidence-caveat">PLUTO is organized by tax lot. A tax lot may include multiple structures or uses, so its classification and unit totals must not be treated as the exact occupancy or use of a particular floor, apartment, storefront, or business. The dataset is updated quarterly. Owner names are not requested or displayed.</p>
      <SourceLink href={result.sourceUrl}>Open the official NYC PLUTO dataset</SourceLink>
    </section>
  );
}

function PropertyResult({
  property,
  observedAt,
  sourceStatuses,
  searchQuery,
}: {
  property: NycHpdProperty;
  observedAt: string;
  sourceStatuses: Record<string, SourceStatus>;
  searchQuery: string;
}) {
  const violations = [...property.violations].sort((left, right) =>
    publicDateTimestamp(right.inspectionDate) - publicDateTimestamp(left.inspectionDate),
  );
  const complaintGroups = groupComplaintProblems(property.complaints);
  const counts = property.counts;
  const violationSource = sourceStatuses.violations;
  const complaintSource = sourceStatuses.complaints;
  const violationDataAvailable = violationSource?.status === "retrieved";
  const complaintDataAvailable = complaintSource?.status === "retrieved";
  const violationCountsKnown = violationDataAvailable && violationSource?.countKnown !== false;
  const complaintCountsKnown = complaintDataAvailable && complaintSource?.countKnown !== false;
  const openHighHazardCount = counts.openClassBViolations + counts.openClassCViolations;
  const violationHistory: HistoryPagerRecord[] = violations.map((violation) => ({
    key: `hpd-violation-${violation.id ?? `${violation.description}-${violation.inspectionDate}`}`,
    variant: "condition",
    title: violation.classCode ? `Housing-code violation — Class ${violation.classCode}` : "Housing-code violation",
    status: violation.status === "Open" ? "HPD still lists this as open" : violation.status === "Closed" ? "HPD marked this closed" : "Status not provided",
    severity: violation.status === "Open" && ["B", "C"].includes(violation.classCode ?? "") ? "hazard" : violation.status === "Open" ? "open" : violation.status === "Closed" ? "closed" : undefined,
    summary: summarizeHpdViolation(violation.description),
    context: [explainHpdViolationClass(violation.classCode, violation.description === "HPD violation record" ? "" : violation.description), explainHpdCurrentStatus(violation.currentStatus), violation.rentImpairing ? explainHpdRentImpairing() : null].filter(Boolean).join(" "),
    officialText: [violation.id ? `HPD violation ID: ${violation.id}` : null, violation.description].filter(Boolean).join(" · "),
    date: violation.inspectionDate,
    dateLabel: "Inspection date",
    apartment: violation.apartment,
    tag: violation.rentImpairing ? "Serious safety flag" : null,
  }));
  const complaintHistory: HistoryPagerRecord[] = complaintGroups.map((complaint) => {
    const outcome = explainHpdComplaintStatus([...complaint.statuses], [...complaint.descriptions]);
    return {
      key: `hpd-complaint-${complaint.key}`,
      variant: "condition",
      title: [...complaint.categories].map(summarizeHpdComplaintCategory).join("; ") || "Reported housing problem",
      status: outcome.status,
      summary: outcome.summary,
      officialText: [complaint.complaintId ? `HPD complaint ID: ${complaint.complaintId}` : null, ...complaint.categories, ...complaint.statuses, ...complaint.descriptions].filter(Boolean).join(" · "),
      date: complaint.receivedDate,
      dateLabel: "Reported to HPD",
      apartment: [...complaint.apartments].join(", ") || null,
    };
  });
  return (
    <article className="property-result-card">
      <div className="property-result-topline">
        <span className="property-source-tag"><Database size={13} /> HPD building record</span>
        <span className="property-borough"><MapPin size={13} /> {displayBorough(property.borough)}</span>
      </div>
      <div className="property-result-heading">
        <div>
          <h2>{displayStreetAddress(property.address)}</h2>
          <p>{propertyLocationText(property, "nyc")}</p>
        </div>
      </div>
      <section className="result-subsection condition-history-section">
        <div className="result-subsection-heading">
          <h3>Complaints &amp; violations</h3>
        </div>
        <div className="condition-counts renter-condition-counts">
          <div><strong>{violationCountsKnown ? counts.openViolations.toLocaleString() : "—"}</strong><span>Violations still open</span></div>
          <div className={violationCountsKnown && counts.openClassBViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationCountsKnown ? counts.openClassBViolations.toLocaleString() : "—"}</strong><span>Hazardous (Class B)</span>
          </div>
          <div className={violationCountsKnown && counts.openClassCViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationCountsKnown ? counts.openClassCViolations.toLocaleString() : "—"}</strong><span>Immediately hazardous (Class C)</span>
          </div>
          <div className={violationCountsKnown && counts.openRentImpairingViolations > 0 ? "condition-count-warning" : ""}>
            <strong>{violationCountsKnown ? counts.openRentImpairingViolations.toLocaleString() : "—"}</strong><span>Serious safety flags</span>
          </div>
          <div><strong>{complaintCountsKnown ? counts.complaints.toLocaleString() : "—"}</strong><span>Complaint reports</span></div>
          <div><strong>{complaintCountsKnown ? counts.complaintProblems.toLocaleString() : "—"}</strong><span>Problems reported</span></div>
        </div>
        <p className="plain-record-explainer">A complaint is something a person reported to NYC’s housing agency (HPD). A violation is a formal notice HPD issued after an inspection. One report can include several problems. “Open” or “closed” describes the agency’s record, not a new inspection today. The five-year view is a starting point, not a deletion rule: older records without a clearly resolved status remain visible, and all returned history remains available.</p>
        {violationCountsKnown && openHighHazardCount > 0 && (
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
                <HistoryPager records={violationHistory} label="violation records" query={searchQuery} buildingId={property.buildingId} paginationSource="hpd_violations" hasMore={violationCountsKnown && counts.totalViolations !== undefined ? counts.totalViolations > violations.length : violations.length === 25} />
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
                <HistoryPager records={complaintHistory} label="complaints" query={searchQuery} buildingId={property.buildingId} paginationSource="hpd_complaints" hasMore={complaintCountsKnown ? counts.complaintProblems > property.complaints.length : property.complaints.length === 25} />
                {!complaintCountsKnown && <p className="more-records-note">The all-time complaint count could not be confirmed. The first page is available; more records can still be requested.</p>}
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
type DobDetail = { label: string; value: string };
type DobDisplayRecord = {
  key: string;
  kind: string;
  title: string;
  status?: string;
  date: string | null;
  dateLabel: string;
  summary?: string;
  description?: string;
  details: DobDetail[];
};
function DobRecordCard({
  title,
  count,
  countKnown = true,
  note,
  records,
  emptyMessage,
  unavailableMessage,
  sourceLinks,
  incomplete,
  query,
  paginationSource,
  hasMore,
}: {
  title: string;
  count: number;
  countKnown?: boolean;
  note: string;
  records: DobDisplayRecord[];
  emptyMessage: string;
  unavailableMessage?: string;
  sourceLinks: { label: string; href: string }[];
  incomplete?: boolean;
  query: string;
  paginationSource: "dob_complaints" | "dob_enforcement";
  hasMore: boolean;
}) {
  return (
    <section className="dob-record-card" aria-label={title}>
      <header className="dob-record-card-header">
        <div>
          <h4>{title}</h4>
          <p>{note} The five-year view is the default; older records that are not clearly resolved remain included.</p>
        </div>
        <span className="dob-record-count" aria-label={countKnown ? `${count} records returned` : "Record count unavailable"}>{countKnown ? count.toLocaleString() : "—"}</span>
      </header>
      {unavailableMessage ? (
        <p className="dob-card-empty">{unavailableMessage}</p>
      ) : records.length ? (
        <>
          {incomplete && <p className="dob-card-incomplete">Some DOB sources could not be reached. The records shown here are partial.</p>}
          <HistoryPager records={records.map((record) => ({ ...record, variant: "dob" as const }))} label="DOB records" query={query} paginationSource={paginationSource} hasMore={hasMore} />
        </>
      ) : (
        <p className="dob-card-empty">{emptyMessage}</p>
      )}
      <footer className="dob-record-card-footer">
        {sourceLinks.map((source) => <SourceLink href={source.href} key={source.href}>{source.label}</SourceLink>)}
      </footer>
    </section>
  );
}
function compactDetail(label: string, value: string | null | undefined): DobDetail | null {
  return value ? { label, value } : null;
}

function DobAgencyHistory({ records, query }: { records: NycDobSearchResult | null | undefined; query: string }) {
  if (!records || records.status !== "success") return null;
  const complaintRows: DobDisplayRecord[] = records.complaints.map((row) => {
    const categoryLabels: Record<string, string> = {
      "01": "Construction or plumbing accident reported",
      "03": "Nearby building protection issue reported",
      "04": "After-hours work reported",
      "05": "Work without a permit reported",
      "1V": "Electrical enforcement work order",
      "1W": "Plumbing enforcement work order",
      "1X": "Construction enforcement work order",
      "1Z": "DOB enforcement work order",
    };
    const dispositionLabels: Record<string, string> = {
      I1: "DOB marked the complaint as unsubstantiated based on department records.",
      I2: "No violation was warranted at the time of inspection.",
      I3: "A compliance inspection was performed.",
      A1: "Building violations were served.",
      A2: "A criminal court summons was served.",
      A3: "A full stop-work order was served.",
      A8: "An OATH violation was served.",
      A9: "OATH and DOB violations were served.",
      L1: "A partial stop-work order was issued.",
      L2: "The stop-work order was fully lifted.",
      L3: "The stop-work order was partly lifted.",
      J2: "The complaint was resolved through a periodic inspection.",
      C1: "The inspector could not get access on the first attempt.",
      C2: "The inspector could not get access on the second attempt.",
    };
    const category = row.category?.trim().toUpperCase() ?? "";
    const disposition = row.dispositionCode?.trim().toUpperCase() ?? "";
    const categoryText = categoryLabels[category] ?? (category ? `DOB complaint category ${category}` : "Complaint category not provided");
    const dispositionText = dispositionLabels[disposition]
      ?? (disposition ? `DOB response code ${disposition}; meaning not confirmed` : null);
    return {
      key: `dob-complaint-${row.id ?? `${row.dateEntered}-${row.category}`}`,
      kind: "Complaint",
      title: row.id ? `Complaint #${row.id}` : "Complaint record",
      status: simplifyDobRecordStatus(row.status),
      date: row.dateEntered,
      dateLabel: "Reported",
      summary: categoryText,
      details: [
        compactDetail("Inspection date", row.inspectionDate ? displayDate(row.inspectionDate) : null),
        compactDetail("DOB response date", row.dispositionDate ? displayDate(row.dispositionDate) : null),
        compactDetail("DOB response", dispositionText),
        compactDetail("Assigned unit", row.unit),
        compactDetail("Agency category code", category || null),
      ].filter((item): item is DobDetail => Boolean(item)),
    };
  }).sort((left, right) => publicDateTimestamp(right.date) - publicDateTimestamp(left.date));
  const violationRows: DobDisplayRecord[] = [
    ...records.legacyViolations.map((row) => ({
      key: `legacy-${row.id ?? row.violationNumber ?? row.issueDate}`,
      kind: "Civil penalty",
      title: row.violationNumber ? `Violation #${row.violationNumber}` : "Civil penalty record",
      date: row.issueDate,
      dateLabel: "Issued",
      summary: row.description ? undefined : "DOB did not publish a description for this record.",
      description: row.description ?? undefined,
      details: [
        compactDetail("Violation type code", row.violationType),
        compactDetail("ECB number", row.ecbNumber),
        compactDetail("Disposition date", row.dispositionDate ? displayDate(row.dispositionDate) : null),
        compactDetail("Disposition notes", row.dispositionComments),
      ].filter((item): item is DobDetail => Boolean(item)),
    })),
    ...records.safetyViolations.map((row) => ({
      key: `safety-${row.id ?? row.issueDate}`,
      kind: "Safety violation",
      title: row.violationNumber ? `Violation #${row.violationNumber}` : "Safety violation record",
      status: simplifyDobRecordStatus(row.status),
      date: row.issueDate,
      dateLabel: "Issued",
      summary: row.remarks ? undefined : row.violationType ? `Violation type: ${humanizeAgencyText(row.violationType)}` : "DOB did not publish a description for this record.",
      description: row.remarks ?? undefined,
      details: [
        compactDetail("Violation type", row.remarks ? row.violationType : null),
        compactDetail("Device type", row.deviceType),
        compactDetail("Compliance cycle ends", row.cycleEndDate ? displayDate(row.cycleEndDate) : null),
      ].filter((item): item is DobDetail => Boolean(item)),
    })),
    ...records.ecbViolations.map((row) => ({
      key: `ecb-${row.id ?? row.issueDate}`,
      kind: "OATH/ECB summons",
      title: row.violationNumber ? `Summons #${row.violationNumber}` : "Summons record",
      status: simplifyDobRecordStatus(row.status),
      date: row.issueDate,
      dateLabel: "Issued",
      summary: [
        row.violationType ? humanizeAgencyText(row.violationType) : null,
        row.severity ? `Severity: ${humanizeAgencyText(row.severity)}` : null,
      ].filter(Boolean).join(" · ") || undefined,
      details: [
        compactDetail("Related DOB violation number", row.dobViolationNumber),
        compactDetail("Served date", row.servedDate ? displayDate(row.servedDate) : null),
        compactDetail("Hearing date", row.hearingDate ? displayDate(row.hearingDate) : null),
      ].filter((item): item is DobDetail => Boolean(item)),
    })),
  ].sort((left, right) => publicDateTimestamp(right.date) - publicDateTimestamp(left.date));
  const complaintsSource = records.sources.dobComplaints;
  const complaintUnavailable = complaintsSource?.status === "unavailable";
  const enforcementSources = [records.sources.dobLegacyViolations, records.sources.dobSafetyViolations, records.sources.dobEcbViolations]
    .filter((source) => source !== undefined);
  const enforcementUnavailable = enforcementSources.length > 0 && enforcementSources.every((source) => source.status === "unavailable" || source.status === "not_searched");
  const complaintIncomplete = complaintUnavailable;
  const enforcementIncomplete = enforcementSources.some((source) => source.status === "unavailable" || source.status === "not_searched");
  const complaintCountKnown = complaintsSource?.status === "retrieved" && (complaintsSource as SourceStatus).countKnown !== false;
  const enforcementCountKnown = enforcementSources.length === 3 && enforcementSources.every((source) => source.status === "retrieved" && (source as SourceStatus).countKnown !== false);
  const complaintCount = complaintsSource?.recordCount ?? complaintRows.length;
  const enforcementCount = enforcementSources.reduce((sum, source) => sum + (source.recordCount ?? 0), 0);
  const complaintSources = [{ label: "DOB complaints dataset", href: records.sourceLinks.complaints }];
  const enforcementLinks = [
    { label: "Older DOB penalties", href: records.sourceLinks.legacyViolations },
    { label: "DOB NOW safety violations", href: records.sourceLinks.safetyViolations },
    { label: "OATH/ECB summonses", href: records.sourceLinks.ecbViolations },
  ];
  return (
    <section className="result-subsection dob-history-section">
      <div className="result-subsection-heading">
        <h3>Department of Buildings records</h3>
        <span>Newest first · all dates MM/DD/YYYY</span>
      </div>
      <div className="dob-record-card-grid">
        <DobRecordCard
          title="DOB complaints"
          count={complaintCount}
          note="Reports sent to DOB. A report does not mean the department found a violation."
          countKnown={complaintCountKnown}
          records={complaintRows}
          emptyMessage="No matching DOB complaint reports were returned for this address."
          unavailableMessage={complaintUnavailable && complaintRows.length === 0 ? "DOB complaint records could not be retrieved. This is unknown, not zero." : undefined}
          sourceLinks={complaintSources}
          incomplete={complaintIncomplete}
          query={query}
          paginationSource="dob_complaints"
          hasMore={Boolean(complaintsSource?.truncated)}
        />
        <DobRecordCard
          title="DOB violations, penalties & summonses"
          count={enforcementCount}
          note="Includes civil penalties, safety violations and OATH/ECB summonses. Similar records can appear in more than one DOB system."
          countKnown={enforcementCountKnown}
          records={violationRows}
          emptyMessage="No matching DOB enforcement records were returned from the sources that responded."
          unavailableMessage={enforcementUnavailable && violationRows.length === 0 ? "DOB enforcement sources could not be retrieved or were not searchable for this address. This is unknown, not zero." : undefined}
          sourceLinks={enforcementLinks}
          incomplete={enforcementIncomplete}
          query={query}
          paginationSource="dob_enforcement"
          hasMore={enforcementSources.some((source) => source.truncated)}
        />
      </div>
      {enforcementSources.some((source) => source.truncated) && (
        <p className="dob-results-limit-note">More DOB enforcement history is available from the agency and is loaded in 25-row requests. Counts can include duplicate records across separate agency datasets.</p>
      )}
    </section>
  );
}
function sourceCountText(source: NycDobPropertySourceStatus) {
  if (source.status === "unavailable") return "Source unavailable";
  if (source.status === "not_searched") return "Not searched";
  if (source.countKnown) return `${source.recordCount.toLocaleString()} source records`;
  return `${source.loadedCount.toLocaleString()} loaded; total unknown`;
}

function DobPropertyHistory({ records, query }: { records: NycDobPropertyRecordsResult | null | undefined; query: string }) {
  if (!records || records.status !== "success") return null;
  const permitSources = [records.sources.dobNowPermits, records.sources.dobBisPermits].filter(Boolean);
  const certificateSources = [records.sources.dobLegacyCertificates, records.sources.dobNowCertificates].filter(Boolean);
  const permitRows: HistoryPagerRecord[] = records.permits.map((record) => ({
    key: record.key,
    variant: "dob",
    kind: record.kind,
    title: record.title,
    status: record.status ?? undefined,
    date: record.date,
    dateLabel: record.dateLabel,
    summary: record.summary ?? undefined,
    description: record.description ?? undefined,
    details: record.details,
  }));
  const certificateRows: HistoryPagerRecord[] = records.certificates.map((record) => ({
    key: record.key,
    variant: "dob",
    kind: record.kind,
    title: record.title,
    status: record.status ?? undefined,
    date: record.date,
    dateLabel: record.dateLabel,
    summary: record.summary ?? undefined,
    description: record.description ?? undefined,
    details: record.details,
  }));
  const hasPermitFailure = permitSources.some((source) => source.status !== "retrieved");
  const hasCertificateFailure = certificateSources.some((source) => source.status !== "retrieved");
  const allPermitCountsKnownZero = permitSources.length === 2 && permitSources.every((source) => source.status === "retrieved" && source.countKnown && source.recordCount === 0);
  const allCertificateCountsKnownZero = certificateSources.length === 2 && certificateSources.every((source) => source.status === "retrieved" && source.countKnown && source.recordCount === 0);
  const renderSourceCounts = (sources: NycDobPropertySourceStatus[]) => (
    <dl className="dob-record-details">
      {sources.map((source) => <div key={source.id}><dt>{source.title}</dt><dd>{sourceCountText(source)}</dd></div>)}
    </dl>
  );
  return (
    <section className="result-subsection dob-history-section">
      <div className="result-subsection-heading">
        <h3>DOB construction permits & Certificates of Occupancy</h3>
        <span>Additional building history, including properties without an HPD profile · newest first</span>
      </div>
      <div className="dob-record-card-grid">
        <section className="dob-record-card" aria-label="DOB construction permit history">
          <header className="dob-record-card-header">
            <div>
              <h4>Construction permits</h4>
              <p>Issued permit records from DOB NOW and legacy BIS. These can apply to houses, apartments, mixed-use, and commercial premises. A permit does not establish that work was completed or passed inspection.</p>
            </div>
          </header>
          {renderSourceCounts(permitSources)}
          {permitRows.length ? (
            <HistoryPager records={permitRows} label="construction permits" query={query} />
          ) : allPermitCountsKnownZero ? (
            <p className="dob-card-empty">No permit records matched this property in the two connected issuance datasets.</p>
          ) : (
            <p className="dob-card-empty">No permit rows were returned. At least one source was unavailable, not searched, or could not confirm its all-time count. This is not proof that no permits exist.</p>
          )}
          {hasPermitFailure && <p className="dob-card-incomplete">Permit-source coverage is partial for this search. Check source status below.</p>}
          {permitSources.some((source) => source.truncated) && <p className="dob-results-limit-note">Each permit source initially returns up to 25 newest rows. Open the official datasets for their full records.</p>}
          <footer className="dob-record-card-footer">
            <SourceLink href={records.sourceLinks.dobNowPermits}>DOB NOW approved permits</SourceLink>
            <SourceLink href={records.sourceLinks.dobBisPermits}>BIS permit issuance</SourceLink>
          </footer>
        </section>
        <section className="dob-record-card" aria-label="DOB Certificates of Occupancy history">
          <header className="dob-record-card-header">
            <div>
              <h4>Certificates of Occupancy</h4>
              <p>Legacy BIS and DOB NOW C/O records. These can help identify the occupancy approvals recorded for a house or business premises; a certificate record is not a current safety certification or proof of present occupancy.</p>
            </div>
          </header>
          {renderSourceCounts(certificateSources)}
          {certificateRows.length ? (
            <HistoryPager records={certificateRows} label="Certificates of Occupancy" query={query} />
          ) : allCertificateCountsKnownZero ? (
            <p className="dob-card-empty">No Certificate of Occupancy records matched this property in the two connected datasets.</p>
          ) : (
            <p className="dob-card-empty">No certificate rows were returned. Current DOB NOW C/O records require a verified building BIN; source failures and unsearched records remain unknown.</p>
          )}
          {hasCertificateFailure && <p className="dob-card-incomplete">Certificate coverage is partial. The current DOB NOW C/O source is only searched by verified BIN; its filer-address fields are never used to match a property.</p>}
          {certificateSources.some((source) => source.truncated) && <p className="dob-results-limit-note">Each certificate source initially returns up to 25 newest rows. Open the official datasets for their full records.</p>}
          <footer className="dob-record-card-footer">
            <SourceLink href={records.sourceLinks.dobLegacyCertificates}>Legacy BIS Certificates of Occupancy</SourceLink>
            <SourceLink href={records.sourceLinks.dobNowCertificates}>DOB NOW Certificates of Occupancy</SourceLink>
          </footer>
        </section>
      </div>
      <p className="more-records-note">Coverage limits: DOB NOW: Build Approved Permits excludes certain Electrical, Elevator, and Limited Alteration Application permit datasets. These permit and certificate feeds do not provide a comprehensive standalone inspection history. DOB complaint records may show inspection dates where published.</p>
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
            nycPluto: "NYC property-type and tax-lot data",
            dobNowPermits: "DOB NOW approved construction permits",
            dobBisPermits: "Legacy BIS permit issuance",
            dobLegacyCertificates: "Legacy BIS Certificates of Occupancy",
            dobNowCertificates: "DOB NOW Certificates of Occupancy",
          };
          const visitorTitle = sourceNames[key] ?? source.title;
          const loaded = source.loadedCount ?? source.recordCount;
          const description = isOk
            ? source.countKnown === false
              ? `${loaded.toLocaleString()} records loaded so far; the all-time source count could not be confirmed. More records may exist.`
              : `${source.recordCount.toLocaleString()} total source records; ${loaded.toLocaleString()} loaded initially${source.truncated ? ". Additional records are available in pages." : "."}`
            : isError
              ? "The public agency data service could not be reached for this check."
              : source.status === "not_searched" && source.error
                ? source.error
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
                {isOk ? source.countKnown === false ? "Partial count" : "Checked" : isError ? "Not available" : "Not checked"}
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
  // Keep mixed-jurisdiction rows for the heading. The NYC-only renderer must
  // receive only HPD records; Yonkers parcel rows have a different contract.
  const resultProperties = result?.results ?? [];
  const properties: NycHpdProperty[] = resultProperties.filter(
    (property): property is NycHpdProperty => "buildingId" in property,
  );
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
              <h1>{query ? `Records for ${resultProperties.length === 1 ? `${displayStreetAddress(resultProperties[0].address)}, ${propertyLocationText(resultProperties[0], region)}` : query}` : "Search a building"}</h1>
              <p>{region === "nyc" || region === "all"
                ? "Review NYC housing complaints, code violations, and Department of Buildings records."
                : region === "yonkers"
                  ? "Verify a Westchester County parcel and open the official Yonkers building-record system."
                  : "New Jersey parcel and construction-permit history is available on the dedicated NJ search page; complaints and code violations are not yet connected statewide."}</p>
            </div>
            <span className={`coverage-stamp${region === "nyc" || region === "all" ? " is-live" : " is-pending"}`}>
              {region === "nyc" || region === "all" ? "NYC records connected" : region === "yonkers" ? "Yonkers parcel lookup" : "Address located · records pending"}
            </span>
          </div>
          <div className="search-again-panel">
            <SearchForm initialQuery={query} initialRegion={region} compact />
          </div>
          {searchError && <UnavailableMessage message={searchError} sourceLinks={{ "NYC HPD Online": "https://hpdonline.nyc.gov/hpdonline/", "NYC Open Data": "https://data.cityofnewyork.us/" }} />}
          {!query && (
            <section className="no-property-results">
              <h2>Enter an address to review its public record.</h2>
              <p>{region === "yonkers"
              ? "Enter a Yonkers street address to verify its Westchester County parcel and open the City's building-record sources."
              : region === "new_jersey"
                ? "Enter a New Jersey address to review parcel matches and available construction permits. Complaints and confirmed code violations are not yet connected statewide."
                : "Enter a street address. NYC searches check HPD housing conditions and DOB building records; Yonkers checks county parcels and links to City records."}</p>
            </section>
          )}
          {result?.status === "not_connected" && (
            <UnavailableMessage message={result.message ?? "This jurisdiction is not connected yet."} sourceLinks={result.sourceLinks} />
          )}
          {result?.status === "invalid_query" && (
            <UnavailableMessage
              message={result.message ?? "Enter a street address with a house number and street name."}
              sourceLinks={region === "yonkers" ? result.sourceLinks : { "HPD building index": "https://data.cityofnewyork.us/d/kj4p-ruqc", "HPD Online": "https://hpdonline.nyc.gov/hpdonline/" }}
            />
          )}
          {result?.status === "partial" && region === "yonkers" && (
            <YonkersParcelResults result={result} />
          )}

          {result?.status === "not_found" && region === "yonkers" && (
            <UnavailableMessage message="No matching Yonkers parcel was returned for this address. Check the house number and street spelling, or use the City's property viewer directly." sourceLinks={result.sourceLinks} />
          )}
          {result?.status === "source_unavailable" && region === "yonkers" && (
            <UnavailableMessage message={result.message ?? "The county parcel service is temporarily unavailable."} sourceLinks={result.sourceLinks} />
          )}
          {result?.status === "success" && (
            <>
              <section className="live-search-status">
                <div><CheckCircle2 size={17} /> NYC public property and building-record sources queried</div>
                <p>Ownr checks HPD housing records, DOB address-based complaints/enforcement, and NYC tax-lot property classifications. HPD does not cover every building type; source coverage is explained separately for each record family.</p>
              </section>
              {result.message && (
                <section className="region-coverage-notice">
                  <div><CircleAlert size={17} /> Partial regional coverage</div>
                  <p>{result.message} NYC has live HPD/DOB condition records. Yonkers has county parcel verification and official City record links; New Jersey condition records are still in development.</p>
                </section>
              )}
              <NycPropertyContext result={result.propertyContext} />
              <div className="results-count-line">
                <strong>{properties.length.toLocaleString()} matching HPD building{properties.length === 1 ? "" : "s"}</strong>
                <span>{result.truncated ? "A source query cap was reached; additional records may exist." : sources.buildings?.status === "unavailable" ? "Address matched from daily condition records; building index unavailable" : "Address match against HPD's building-jurisdiction index"}</span>
              </div>
              {properties.length > 0 ? (
                <div className="property-results-list">
                  {properties.map((property) => (
                    <PropertyResult key={property.id} property={property} observedAt={result.observedAt} sourceStatuses={sources} searchQuery={query} />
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
                      <h2>No HPD building record was matched to this address.</h2>
                      <p>This does not mean the property has no history. The HPD index does not include every NYC building or every property type; many one- and two-family houses and commercial premises will not have an HPD building profile. DOB complaints and enforcement datasets, construction-permit records, and Certificates of Occupancy are searched separately where the address or a verified building BIN can be matched. The PLUTO tax-lot profile above may help identify the property's assessed use. Permits and occupancy documents are not inspection results or proof of current safety.</p>
                    </>
                  )}
                  <SourceLink href="https://hpdonline.nyc.gov/hpdonline/">Open HPD Online</SourceLink>
                </section>
              )}
              <DobAgencyHistory records={result.dob} query={query} />
              <DobPropertyHistory records={result.dobPropertyRecords} query={query} />

              <SourceStatusPanel sources={sources} />
              {limitations.length > 0 && (
                <details className="search-disclosures">
                  <summary>About these records and sources</summary>
                  <div className="search-disclosures-content">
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
                  </div>
                </details>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
