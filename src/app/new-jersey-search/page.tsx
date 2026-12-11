import Link from "next/link";
import { AlertTriangle, ArrowLeft, ArrowUpRight, ExternalLink, MapPin } from "lucide-react";
import { SearchForm } from "@/components/search-form";
import { SiteHeader } from "@/components/site-header";
import { formatPublicDate } from "@/lib/date-format.mjs";
import { searchNewJerseyPropertyAddress } from "@/lib/jurisdictions/new-jersey/records.mjs";
import type { NjPropertySearchResult } from "@/lib/jurisdictions/new-jersey/records.mjs";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

function displayDate(value: string | null | undefined) {
  if (!value) return "Not provided";
  const raw = String(value);
  const normalized = /^\d{13}$/.test(raw) ? new Date(Number(raw)).toISOString() : raw;
  return formatPublicDate(normalized, "Date unavailable");
}

function titleCase(value: string | null | undefined) {
  if (!value) return "Not published";
  return value.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_match, prefix, letter) => `${prefix}${letter.toUpperCase()}`);
}

function SourceState({ result }: { result: NjPropertySearchResult }) {
  const sources = Object.values(result.sources);
  if (!sources.length) return null;
  return (
    <div className={styles.sourceState} aria-label="Source retrieval status">
      {sources.map((source) => (
        <div className={styles.sourceStateRow} key={source.id}>
          <span className={source.status === "retrieved" ? styles.stateGood : styles.stateWarning} aria-hidden="true" />
          <span>{source.title}</span>
          <strong>{source.status === "retrieved" ? `${source.recordCount} rows` : source.status === "unavailable" ? "Unavailable" : "Not searched"}</strong>
        </div>
      ))}
    </div>
  );
}

function ParcelSection({ result }: { result: NjPropertySearchResult }) {
  if (result.properties.length === 0) return null;
  return (
    <section className={styles.section} aria-labelledby="parcel-heading">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.eyebrow}>NJGIN · MOD-IV</p>
          <h2 id="parcel-heading">Matched property parcels</h2>
        </div>
        <span className={styles.count}>{result.properties.length} {result.properties.length === 1 ? "parcel" : "parcels"}</span>
      </div>
      <p className={styles.sectionIntro}>These are statewide parcel/address matches, not building-condition records or legal boundary determinations.</p>
      <div className={styles.records}>
        {result.properties.map((property) => (
          <article className={styles.record} key={property.id}>
            <h3>{titleCase(property.address)}</h3>
            <p className={styles.location}><MapPin size={14} aria-hidden="true" /> {titleCase(property.municipality)}, {property.county ? `${titleCase(property.county)} County` : "New Jersey"}</p>
            <dl className={styles.detailGrid}>
              <div><dt>Parcel ID</dt><dd>{property.parcelId}</dd></div>
              <div><dt>Tax block / lot</dt><dd>{property.block} / {property.lot}</dd></div>
              <div><dt>MOD-IV municipality code</dt><dd>{property.municipalityCode}</dd></div>
              <div><dt>Qualifier</dt><dd>{property.qualifier ?? "None shown"}</dd></div>
              <div><dt>MOD-IV property class</dt><dd>{property.propertyClass ?? "Not published"}</dd></div>
              <div><dt>Reported year built</dt><dd>{property.yearBuilt ?? "Not published"}</dd></div>
              <div><dt>Parcel publication date</dt><dd>{displayDate(property.parcelUpdatedAt ? String(property.parcelUpdatedAt) : null)}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function PermitSection({ result }: { result: NjPropertySearchResult }) {
  const permitSource = result.sources.njDcaPermits;
  if (!result.properties.length) return null;
  return (
    <section className={styles.section} aria-labelledby="permits-heading">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.eyebrow}>NJ DEPARTMENT OF COMMUNITY AFFAIRS</p>
          <h2 id="permits-heading">Construction permits and certificates</h2>
        </div>
        <span className={styles.count}>{result.permits.length} {result.permits.length === 1 ? "record" : "records"}</span>
      </div>
      <p className={styles.sectionIntro}>Matched at the tax-lot level using MOD-IV municipality code, block, and lot. This source does not provide an address or unit-level qualifier.</p>
      {permitSource?.status === "unavailable" ? (
        <p className={styles.warningText}>The parcel matched, but NJ DCA’s permit dataset could not be retrieved. Permit history is unknown for this search—not zero.</p>
      ) : result.permits.length === 0 ? (
        <p className={styles.emptyText}>No matching permit rows were returned from the dataset’s currently published window. This does not establish that no permit or other property record exists.</p>
      ) : (
        <div className={styles.records}>
          {result.permits.map((permit) => (
            <article className={styles.permit} key={permit.id}>
              <div className={styles.permitTopline}>
                <span className={styles.permitStatus}>
                  {permit.statusDescription ?? `Source status ${permit.sourceStatus ?? "not supplied"}`}
                  {permit.sourceStatus ? ` · code ${permit.sourceStatus}` : ""}
                </span>
                <span className={styles.permitDate}>{displayDate(permit.certificateDate || permit.permitDate)}</span>
              </div>
              <h3>{permit.permitTypeDescription ?? "Construction permit"}</h3>
              <dl className={styles.detailGrid}>
                <div><dt>Permit number</dt><dd>{permit.permitNumber ?? "Not supplied"}</dd></div>
                <div><dt>Permit date</dt><dd>{displayDate(permit.permitDate)}</dd></div>
                <div><dt>Certificate date</dt><dd>{displayDate(permit.certificateDate)}</dd></div>
                <div><dt>Original permit type</dt><dd>{permit.permitType ?? "Not supplied"}</dd></div>
                <div><dt>Tax block / lot</dt><dd>{permit.block ?? "—"} / {permit.lot ?? "—"}</dd></div>
                <div><dt>Source record ID</dt><dd>{permit.recordId}</dd></div>
              </dl>
              <a className={styles.recordLink} href={permit.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={14} aria-hidden="true" /></a>
            </article>
          ))}
        </div>
      )}
      <p className={styles.sourceNote}>NJ DCA describes this as raw, unaudited monthly data. It covers most, but not all, municipalities and removes records after 60 months. The most recent two months may not yet be reviewed.</p>
    </section>
  );
}

function RecordCoverageNotice() {
  return (
    <section className={styles.section} aria-labelledby="coverage-heading">
      <div className={styles.notice}>
        <AlertTriangle size={20} aria-hidden="true" />
        <div>
          <h2 id="coverage-heading">Complaints, inspections, and code violations are not yet searched statewide</h2>
          <p>Ownr does not currently retrieve New Jersey building complaints, municipal code violations, or individual inspection reports for this address. A missing permit row is not a clean record and is not evidence that a building is safe.</p>
        </div>
      </div>
      <div className={styles.referenceLinks}>
        <div>
          <h3>NJ DCA Bureau of Housing Inspection</h3>
          <p>For hotels and multiple dwellings generally containing three or more dwelling units. The portal supports property searches and may provide inspection reports, certificates, and judgments; some actions are reserved for registered owners or authorized agents.</p>
          <a href="https://www.nj.gov/dca/codes/offices/housinginspection.shtml" target="_blank" rel="noreferrer">Program information <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://serviceportal.dca.nj.gov/ultra-bhi-home/ultra-bhi-propertysearch/" target="_blank" rel="noreferrer">Search DCA housing-inspection properties <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://app.powerbigov.us/view?r=eyJrIjoiZmI2MzIxZDEtN2UwNi00M2VlLWJiZjgtNTMzMTExYjc3YzgyIiwidCI6IjUwNzZjM2QxLTM4MDItNGI5Zi1iMzZhLWUwYTQxYmQ2NDJhNyJ9" target="_blank" rel="noreferrer">BHI property list for OPRA purposes <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
        <div>
          <h3>Municipal property files</h3>
          <p>NJ construction-code rules require municipal enforcing agencies to maintain central property files by block and lot, including permit applications, inspection reports, and relevant correspondence.</p>
          <a href="https://www.nj.gov/dca/codes/codreg/pdf_regs/njac_5_23_4.pdf#page=27" target="_blank" rel="noreferrer">N.J.A.C. 5:23-4.5(a) <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://www.nj.gov/grc/" target="_blank" rel="noreferrer">NJ Government Records Council / OPRA <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

function SourceMethodology({ result }: { result: NjPropertySearchResult }) {
  return (
    <details className={styles.methodology}>
      <summary>Sources, matching method, and limitations</summary>
      <ul>
        {result.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
        <li>Parcel matching uses the NJGIN property-location field and municipality name. It does not use owner mailing address fields.</li>
        <li>DCA permit rows are joined with the NJGIN MOD-IV code, exact block, and exact lot. DCA's separate `comu` field is not used as a parcel join key.</li>
      </ul>
      <div className={styles.referenceLinksInline}>
        <a href="https://www.nj.gov/njgin/edata/parcels/" target="_blank" rel="noreferrer">NJGIN parcel source <ExternalLink size={13} aria-hidden="true" /></a>
        <a href="https://data.nj.gov/Reference-Data/NJ-Construction-Permit-Data/w9se-dmra" target="_blank" rel="noreferrer">NJ DCA permit dataset <ExternalLink size={13} aria-hidden="true" /></a>
      </div>
    </details>
  );
}

export default async function NewJerseySearchPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawQuery = params.q;
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery ?? "").trim();
  const result = query ? await searchNewJerseyPropertyAddress(query) : null;

  return (
    <>
      <SiteHeader />
      <main className={`page-shell ${styles.main}`}>
        <Link href="/" className={styles.backLink}><ArrowLeft size={15} aria-hidden="true" /> Back to Ownr home</Link>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>NEW JERSEY · STATEWIDE PARCEL AND PERMIT SEARCH</p>
          <h1>New Jersey property records</h1>
          <p>Match an address to NJGIN tax parcels and check the NJ DCA’s published construction-permit and certificate records.</p>
        </header>
        <div className={styles.searchWrap}>
          <SearchForm initialQuery={query} initialRegion="new_jersey" compact />
        </div>

        {!query ? (
          <section className={styles.startNote}>
            <h2>Search a New Jersey address</h2>
            <p>Enter the street address and municipality—for example, 123 Main Street, Fort Lee, NJ 07024.</p>
            <p>Complaints and confirmed code violations are not part of this statewide connector yet.</p>
          </section>
        ) : result ? (
          <>
            <section className={styles.resultHeader} aria-live="polite">
              <p className={styles.eyebrow}>SEARCHED ADDRESS</p>
              <h2>{result.query}</h2>
              {result.message && <p className={result.status === "source_unavailable" ? styles.warningText : styles.message}>{result.message}</p>}
              <SourceState result={result} />
              {result.truncated && (
                <p className={styles.warningText}>One or more source responses reached Ownr’s retrieval limit. This is a partial result, not a complete property history.</p>
              )}
            </section>
            <ParcelSection result={result} />
            <PermitSection result={result} />
            <RecordCoverageNotice />
            <SourceMethodology result={result} />
          </>
        ) : null}
      </main>
    </>
  );
}
