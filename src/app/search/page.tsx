import Link from "next/link";
import type { ReactNode } from "react";
import type { NycHpdProperty } from "@/lib/jurisdictions/nyc/hpd.mjs";
import { ArrowLeft, ArrowUpRight, Building2, CalendarDays, CheckCircle2, CircleAlert, Database, ExternalLink, FileWarning, MapPin, ShieldAlert } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { runPropertySearch, getSearchErrorMessage } from "@/lib/search/service";
import type { SearchRegion } from "@/lib/search/service";

export const dynamic = "force-dynamic";

function displayDate(value: string | null | undefined) {
  if (!value) return "Date not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

function displayDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function registrationExpiryLabel(expirationDate: string | null, observedAt: string) {
  if (!expirationDate) return "Not stated by HPD";
  const expiry = expirationDate.slice(0, 10);
  const observed = observedAt.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry) || !/^\d{4}-\d{2}-\d{2}$/.test(observed)) return "Date status unknown";
  return expiry < observed ? "Expired in HPD record" : "Not expired in HPD record";
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children} <ExternalLink size={13} /></a>;
}

function UnavailableMessage({ message, sourceLinks }: { message: string; sourceLinks?: Record<string, string> }) {
  return (
    <section className="not-ready-panel" aria-live="polite">
      <div className="not-ready-icon"><ShieldAlert size={25} /></div>
      <span className="section-kicker">CONNECTOR STATUS</span>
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

function PropertyResult({
  property,
  observedAt,
  sourceStatuses,
}: {
  property: NycHpdProperty;
  observedAt: string;
  sourceStatuses: Record<string, { id: string; title: string; status: string; recordCount: number; error: string | null }>;
}) {
  const owners = property.registeredOwnerContacts;
  const otherContacts = property.otherRegistrationContacts;
  const violations = property.violations;
  const complaints = property.complaints;
  const counts = property.counts;

  return (
    <article className="property-result-card">
      <div className="property-result-topline">
        <span className="property-source-tag"><Database size={12} /> NYC HPD PUBLIC RECORD</span>
        <span className="property-borough"><MapPin size={13} /> {property.borough}</span>
      </div>
      <div className="property-result-heading">
        <div>
          <h2>{property.address || "Address not provided"}</h2>
          <p>{property.borough}{property.zip ? `, NY ${property.zip}` : ", NY"}</p>
        </div>
        <span className="building-id">HPD BUILDING {property.buildingId}</span>
      </div>
      <div className="property-facts-grid">
        <div><span>BBL</span><strong>{property.bbl ?? "Not provided"}</strong></div>
        <div><span>BIN</span><strong>{property.bin ?? "Not provided"}</strong></div>
        <div><span>Block / Lot</span><strong>{property.block ?? "—"} / {property.lot ?? "—"}</strong></div>
        <div><span>Registration processed</span><strong>{displayDate(property.registration.lastProcessedDate)}</strong></div>
        <div><span>HPD registration expiry</span><strong>{displayDate(property.registration.expirationDate)}</strong><small className="registration-expiry-note">{registrationExpiryLabel(property.registration.expirationDate, observedAt)}</small></div>
      </div>

      <section className="result-subsection">
        <div className="result-subsection-heading"><h3>Registration contacts</h3><span>{owners.length + otherContacts.length} listed</span></div>
        {owners.length ? <div className="contact-list">
          {owners.map((contact) => <div className="contact-row" key={`${contact.id}-${contact.role}`}>
            <div className="contact-avatar"><Building2 size={16} /></div>
            <div><strong>{contact.name}</strong><span>Listed by HPD as {contact.role}</span></div>
          </div>)}
        </div> : <p className="empty-subsection">{sourceStatuses.contacts?.status === "unavailable" ? "HPD Registration Contacts could not be retrieved for this search. Review source status below." : "No individual or corporate owner contact was returned for the latest registration record."}</p>}
        {otherContacts.length > 0 && <details className="other-contacts">
          <summary>Other HPD registration contacts ({otherContacts.length})</summary>
          <div className="contact-list">
            {otherContacts.map((contact) => <div className="contact-row" key={`${contact.id}-${contact.role}`}>
              <div className="contact-avatar"><Building2 size={16} /></div>
              <div><strong>{contact.name}</strong><span>{contact.role}</span></div>
            </div>)}
          </div>
        </details>}
        <p className="evidence-caveat">These are the roles recorded on an HPD registration, not independent confirmation of current deed ownership or beneficial ownership.</p>
      </section>

      <section className="result-subsection">
        <div className="result-subsection-heading"><h3>Housing conditions</h3><span>Source records</span></div>
        <div className="condition-counts">
          <div><strong>{sourceStatuses.violations?.status === "retrieved" ? counts.openViolations : "—"}</strong><span>Returned open</span></div>
          <div><strong>{sourceStatuses.violations?.status === "retrieved" ? counts.closedViolations : "—"}</strong><span>Returned closed</span></div>
          <div><strong>{sourceStatuses.complaints?.status === "retrieved" ? counts.complaintProblems : "—"}</strong><span>Returned complaint problems</span></div>
        </div>
        {violations.length > 0 && <div className="condition-list">
          <h4><FileWarning size={15} /> HPD violations</h4>
          {violations.slice(0, 5).map((violation) => <div className="condition-row" key={violation.id ?? `${violation.description}-${violation.inspectionDate}`}>
            <div className="condition-row-top"><strong>{violation.classLabel}</strong><span className={`condition-status ${violation.status === "Open" ? "is-open" : ""}`}>{violation.status === "Open" ? "Open in HPD records" : violation.status === "Closed" ? "Closed in HPD records" : violation.status}</span></div>
            <p>{violation.description}</p>
            <span className="condition-date">Inspected {displayDate(violation.inspectionDate)}{violation.apartment ? ` · Apt ${violation.apartment}` : ""}</span>
          </div>)}
          {violations.length > 5 && <p className="more-records-note">Showing 5 of {violations.length} returned violation records.</p>}
        </div>}
        {complaints.length > 0 && <div className="condition-list complaint-list">
          <h4><CircleAlert size={15} /> Public complaints (not verified violations)</h4>
          {complaints.slice(0, 4).map((complaint) => <div className="condition-row" key={complaint.problemId ?? `${complaint.complaintId}-${complaint.receivedDate}`}>
            <div className="condition-row-top"><strong>{[complaint.majorCategory, complaint.minorCategory].filter(Boolean).join(" · ") || "Housing problem report"}</strong><span className="condition-status">{complaint.problemStatus ?? "Status not stated"}</span></div>
            {complaint.statusDescription && <p>{complaint.statusDescription}</p>}
            <span className="condition-date">Received {displayDate(complaint.receivedDate)}{complaint.apartment ? ` · Apt ${complaint.apartment}` : ""}</span>
          </div>)}
          {complaints.length > 4 && <p className="more-records-note">Showing 4 of {complaints.length} returned problem records.</p>}
        </div>}
        <p className="evidence-caveat">These are records returned within the connector's query limits, not lifetime totals. An unavailable source is shown as unavailable rather than counted as zero. HPD describes an open violation as active on its records; that status does not confirm the physical condition remains uncorrected today.</p>
        {violations.length === 0 && complaints.length === 0 && <p className="empty-subsection">{sourceStatuses.violations?.status === "unavailable" || sourceStatuses.complaints?.status === "unavailable" ? "One or more HPD condition datasets could not be retrieved. Review source status below; an unavailable query must not be interpreted as zero records." : "No condition records were returned by these two HPD datasets for this building. This is not a statement that no other records exist."}</p>}
      </section>

      <footer className="property-result-footer">
        <span><CalendarDays size={13} /> Retrieved {displayDateTime(observedAt)}</span>
        <div>
          <SourceLink href={property.registration.sourceUrl}>Registration source</SourceLink>
          <SourceLink href={property.sourceLinks.hpdOnline}>HPD Online</SourceLink>
        </div>
      </footer>
    </article>
  );
}
function SourceStatusPanel({ sources }: { sources: Record<string, { id: string; title: string; status: string; recordCount: number; error: string | null }> }) {
  const entries = Object.entries(sources);
  if (!entries.length) return null;

  return (
    <section className="source-status-panel" aria-label="Public data source status">
      <div className="source-status-heading"><Database size={15} /> Source retrieval status <span>Live lookup · not a bulk import</span></div>
      <div className="source-status-grid">
        {entries.map(([key, source]) => {
          const isOk = source.status === "retrieved";
          const isError = source.status === "unavailable";
          const description = isOk
            ? `${source.recordCount.toLocaleString()} rows retrieved · ${source.id}`
            : isError
              ? `${source.error ?? "Source request unavailable"} · ${source.id}`
              : `Not queried for this result · ${source.id}`;
          return (
            <div className="source-status-item" key={key}>
              <span className={`source-status-dot${isOk ? " is-ok" : isError ? " is-error" : ""}`} />
              <div><strong>{source.title}</strong><span>{description}</span></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const regionLabels: Record<string, string> = {
  all: "All areas",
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
  const region = params.region && Object.hasOwn(regionLabels, params.region) ? params.region as keyof typeof regionLabels : "all";

  let result: Awaited<ReturnType<typeof runPropertySearch>> | null = null;
  let searchError: string | null = null;
  if (query.length >= 3) {
    try {
      result = await runPropertySearch(query, region);
    } catch (error) {
      searchError = getSearchErrorMessage(error);
    }
  }

  const sources = result && "sources" in result && result.sources ? result.sources : {};
  const properties = result?.results ?? [];
  const limitations = result && "limitations" in result ? result.limitations ?? [] : [];
  const sourceLinks = result?.sourceLinks ?? {};

  return (
    <>
      <SiteHeader />
      <main className="subpage-main">
        <div className="page-shell subpage-shell">
          <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to Ownr</Link>
          <div className="search-results-head">
            <span className="section-kicker">PROPERTY & PUBLIC-RECORD SEARCH</span>
            <h1>Research <em>the record.</em></h1>
            <p>Search results show what the connected public source returned—not a title opinion or a complete statement of ownership.</p>
          </div>

          {query && (
            <div className="query-summary">
              <Search size={17} />
              <strong>{query}</strong>
              <span>{regionLabels[region]}</span>
            </div>
          )}

          {searchError && <UnavailableMessage message={searchError} sourceLinks={{ "NYC HPD Online": "https://hpdonline.nyc.gov/hpdonline/", "NYC Open Data": "https://data.cityofnewyork.us/" }} />}

          {!query && (
            <section className="no-property-results">
              <div><Search size={22} /></div>
              <h2>Start with a property address.</h2>
              <p>Enter a street address with a house number and street name. The current live connector searches NYC HPD registration records; owner-name, LLC, parcel-only, Yonkers, and New Jersey searches are still in development.</p>
              <Link href="/#search" className="solid-link">Start a search <ArrowUpRight size={15} /></Link>
            </section>
          )}

          {result?.status === "not_connected" && (
            <UnavailableMessage message={result.message ?? "This jurisdiction is not connected yet."} sourceLinks={result.sourceLinks} />
          )}

          {result?.status === "invalid_query" && (
            <UnavailableMessage message={result.message ?? "Enter a NYC street address with a house number and street name."} sourceLinks={{ registrations: "https://data.cityofnewyork.us/d/tesw-yqqr", hpdOnline: "https://hpdonline.nyc.gov/hpdonline/" }} />
          )}

          {result?.status === "success" && (
            <>
              <section className="live-search-status">
                <div><CheckCircle2 size={17} /> NYC HPD source lookup completed</div>
                <p>Ownr queried HPD's published registrations and, when a matching building was found, its registration contacts, violations, and complaint-problem records. Retrieved records are not yet stored in Ownr.</p>
              </section>

              {result.message && (
                <section className="region-coverage-notice">
                  <div><CircleAlert size={17} /> Partial regional coverage</div>
                  <p>{result.message} A single search does not yet cover all selected jurisdictions.</p>
                </section>
              )}

              <div className="results-count-line">
                <strong>{properties.length.toLocaleString()} matching HPD building{properties.length === 1 ? "" : "s"}</strong>
                <span>{result.truncated ? "Result cap reached; narrow the address." : "Address match against HPD registrations"}</span>
              </div>

              {properties.length > 0 ? (
                <div className="property-results-list">
                  {properties.map((property) => (
                    <PropertyResult key={property.id} property={property} observedAt={result.observedAt} sourceStatuses={sources} />
                  ))}
                </div>
              ) : (
                <section className="no-property-results">
                  <div><CircleAlert size={22} /></div>
                  <h2>No matching HPD registration was returned.</h2>
                  <p>This does not establish that the property does not exist, has no landlord, or has no public records. HPD's registration dataset is not a complete property-title database. Check the address spelling or use the official source directly.</p>
                  <SourceLink href="https://hpdonline.nyc.gov/hpdonline/">Open HPD Online</SourceLink>
                </section>
              )}

              <SourceStatusPanel sources={sources} />

              {limitations.length > 0 && (
                <section className="search-disclosures">
                  <h3>How to interpret these records</h3>
                  <ul>{limitations.map((item) => <li key={item}>{item}</li>)}</ul>
                  <div className="search-source-links">
                    <SourceLink href="https://data.cityofnewyork.us/d/tesw-yqqr">Registrations</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/feu5-w2e2">Registration contacts</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/wvxf-dwi5">HPD violations</SourceLink>
                    <SourceLink href="https://data.cityofnewyork.us/d/ygpa-z7cr">HPD complaints</SourceLink>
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
