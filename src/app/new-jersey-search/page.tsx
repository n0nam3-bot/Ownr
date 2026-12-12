import Link from "next/link";
import { AlertTriangle, ArrowLeft, ExternalLink, MapPin } from "lucide-react";
import { SearchForm } from "@/components/search-form";
import { SiteHeader } from "@/components/site-header";
import { formatPublicDate } from "@/lib/date-format.mjs";
import { buildNjOpraRequestTemplate } from "@/lib/jurisdictions/new-jersey/opra-request.mjs";
import { resolveNjMunicipalitySources } from "@/lib/jurisdictions/new-jersey/municipal-registry.mjs";
import njMunicipalRegistry from "../../../data/sources/nj-municipal-registry.json";
import { searchNewJerseyPropertyAddress } from "@/lib/jurisdictions/new-jersey/records.mjs";
import { describeNjPropertyClass } from "@/lib/property-classification.mjs";
import type { NjPropertySearchResult } from "@/lib/jurisdictions/new-jersey/records.mjs";
import { NewJerseyPermitPager } from "./permit-pager";
import styles from "./page.module.css";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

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
      <p className={styles.sectionIntro}>These are statewide parcel/address matches covering residential houses, apartment properties, commercial and industrial parcels. The assessment class describes the parcel&apos;s recorded use; it does not identify a current storefront tenant or establish condition.</p>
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
              <div><dt>Property type / MOD-IV class</dt><dd>{property.propertyClass ? `${describeNjPropertyClass(property.propertyClass) ?? "Unmapped property class"} · class ${property.propertyClass}` : "Not published"}</dd></div>
              {property.residentialDwellings && <div><dt>Reported residential dwellings</dt><dd>{property.residentialDwellings}</dd></div>}
              {property.commercialDwellings && <div><dt>Reported commercial dwellings</dt><dd>{property.commercialDwellings}</dd></div>}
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
        <p className={styles.warningText}>The parcel matched, but NJ DCA&apos;s permit dataset could not be retrieved. Permit history is unknown for this search—not zero.</p>
      ) : result.permits.length === 0 ? (
        <p className={styles.emptyText}>No matching permit rows were returned from the dataset&apos;s currently published window. This does not establish that no permit or other property record exists.</p>
      ) : (
        <NewJerseyPermitPager permits={result.permits} />
      )}
      <p className={styles.sourceNote}>NJ DCA describes this as raw, unaudited monthly data. It covers most, but not all, municipalities and removes records after 60 months. The most recent two months may not yet be reviewed.</p>
    </section>
  );
}
function MunicipalSourceAccess({ result }: { result: NjPropertySearchResult }) {
  const municipalities = resolveNjMunicipalitySources(result.properties, njMunicipalRegistry.municipalities);
  if (!municipalities.length) return null;

  return (
    <section className={styles.section} aria-label="Municipality-specific public record sources">
      {municipalities.map((municipality) => (
        <div key={municipality.id}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>VERIFIED MUNICIPAL SOURCE PILOT · {municipality.county.toUpperCase()} COUNTY</p>
              <h2 id={`municipal-sources-${municipality.id}`}>Local records in {municipality.name}</h2>
            </div>
            <span className={styles.count}>Manual access only</span>
          </div>
          <p className={styles.sectionIntro}>{municipality.summary}</p>
          <div className={styles.records}>
            {municipality.sources.map((source) => (
              <article className={styles.record} key={source.id}>
                <h3>{source.title}</h3>
                <p className={styles.message}>{source.summary}</p>
                {"contact" in source && source.contact ? <p className={styles.message}>{source.contact}</p> : null}
                <div className={styles.referenceLinksInline}>
                  {source.links.map((link) => (
                    <a href={link.url} target="_blank" rel="noreferrer" key={link.url}>
                      {link.label} <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  ))}
                </div>
                {source.limitations.map((limitation) => (
                  <p className={styles.sourceNote} key={limitation}>{limitation}</p>
                ))}
                {"apiReview" in source && source.apiReview ? (
                  <p className={styles.sourceNote}>
                    Automated access is disabled pending licence/terms review and provider confirmation. The published API rules identify a CC BY-NC-SA 3.0 US data licence and require provider contact for reuse beyond occasional queries. {" "}
                    <a href={source.apiReview.documentationUrl} target="_blank" rel="noreferrer">Review API documentation <ExternalLink size={12} aria-hidden="true" /></a>
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      ))}
      <p className={styles.sourceNote}>These municipality-specific links are not Ownr searches and do not contribute to automated source counts. Resident reports are not proof of a violation, inspection, or enforcement action. Municipal-source coverage is a pilot, not a statewide directory.</p>
    </section>
  );
}

function RecordCoverageNotice({ result }: { result: NjPropertySearchResult }) {
  const opraDraft = buildNjOpraRequestTemplate(result);
  return (
    <section className={styles.section} aria-labelledby="coverage-heading">
      <div className={styles.notice}>
        <AlertTriangle size={20} aria-hidden="true" />
        <div>
          <h2 id="coverage-heading">Additional complaints, inspections, and enforcement are not automatically searched by Ownr yet</h2>
          <p>Ownr currently retrieves NJGIN parcel context and the published NJ DCA construction-permit dataset. The official DCA portals below are manual lookup paths, not Ownr data connections. Municipal complaints and code-enforcement files remain local records. A missing result is not evidence that a property has no history or is safe.</p>
        </div>
      </div>
      <div className={styles.referenceLinks}>
        <div>
          <h3>NJ DCA Bureau of Housing Inspection</h3>
          <p>Program scope includes hotels and multiple dwellings generally containing three or more dwelling units, subject to statutory exclusions and local cooperative arrangements. The portal may provide property reports, inspection certificates, and judgments for properties on file; some functions may require registration or authorization.</p>
          <a href="https://www.nj.gov/dca/codes/offices/housinginspection.shtml" target="_blank" rel="noreferrer">Program information <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://serviceportal.dca.nj.gov/ultra-bhi-home/ultra-bhi-propertysearch/" target="_blank" rel="noreferrer">Open BHI property search <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://app.powerbigov.us/view?r=eyJrIjoiZmI2MzIxZDEtN2UwNi00M2VlLWJiZjgtNTMzMTExYjc3YzgyIiwidCI6IjUwNzZjM2QxLTM4MDItNGI5Zi1iMzZhLWUwYTQxYmQ2NDJhNyJ9" target="_blank" rel="noreferrer">BHI property list for OPRA research <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
        <div>
          <h3>NJ DCA Fire Safety</h3>
          <p>The State portal provides property-search and registration workflows and support for Bureau of Fire Code Enforcement registrations, inspections, invoices, and certificates. It is not a complete history of every local fire official&apos;s inspection or fire-code action; public report access may vary.</p>
          <a href="https://firesolutions.dca.nj.gov/ultra-fire-home/" target="_blank" rel="noreferrer">Open DCA Fire Safety portal <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
        <div>
          <h3>NJ DCA Elevator Safety</h3>
          <p>DCA registers elevator devices statewide, and its portal supports searches of registered devices by county and municipality. Inspection jurisdiction may belong to the State, a local official, or a third-party agency; DCA conducts inspections where the State has jurisdiction.</p>
          <a href="https://www.nj.gov/dca/codes/offices/elevatorsafety.shtml" target="_blank" rel="noreferrer">Program scope and municipal jurisdiction <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://serviceportal.dca.nj.gov/ultra-home/" target="_blank" rel="noreferrer">Open DCA Elevator Safety portal <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
        <div>
          <h3>Municipal property files and OPRA</h3>
          <p>Municipal construction-enforcing agencies maintain central property files by block and lot for properties with permit applications or agency action. Those files include relevant inspection reports and correspondence for permit or certificate applications. Other complaint and enforcement records may be held by separate local offices.</p>
          <a href="https://www.nj.gov/dca/codes/codreg/pdf_regs/njac_5_23_4.pdf#page=30" target="_blank" rel="noreferrer">N.J.A.C. 5:23-4.5(a) · municipal property files <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://www.nj.gov/grc/" target="_blank" rel="noreferrer">NJ Government Records Council / OPRA guidance <ExternalLink size={14} aria-hidden="true" /></a>
          <a href="https://www.nj.gov/grc/custodians/request/index.html" target="_blank" rel="noreferrer">Official adoptable OPRA request form <ExternalLink size={14} aria-hidden="true" /></a>
        </div>
      </div>
      <div className={styles.opraBlock}>
        <h3>Prepare a property-specific municipal records request</h3>
        <p>Ownr has filled this draft with the searched address and any matched NJGIN municipality, county, block, lot, qualifier, and parcel ID. Verify the correct parcel, then copy and edit the draft before submitting it to the appropriate municipal records custodian. This does not send or file a request.</p>
        <label className={styles.opraLabel} htmlFor="nj-opra-request-draft">Editable OPRA request draft</label>
        <textarea id="nj-opra-request-draft" className={styles.opraTemplate} defaultValue={opraDraft} rows={18} spellCheck={false} />
        <p className={styles.sourceNote}>This request asks for existing municipal records. OPRA exemptions, redactions, retention schedules, custodian routing, and fees may apply. If a different department holds a record, send a separate request to that custodian when necessary.</p>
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
        <li>DCA permit rows are joined with the NJGIN MOD-IV code, exact block, and exact lot. DCA&apos;s separate `comu` field is not used as a parcel join key.</li>
        <li>Manual DCA inspection portals, municipality-specific registry links, and the municipal OPRA request draft are not automated Ownr searches and do not contribute records to the source status/count display.</li>
        <li>Municipal registry entries are selected only from the municipality field of a returned NJGIN parcel. No town is inferred from a fuzzy address or text fragment.</li>
        <li>Jersey City SeeClickFix entries are resident-submitted reports/service requests, not verified code violations or inspection findings; Ownr does not query the SeeClickFix API.</li>
      </ul>
      <div className={styles.referenceLinksInline}>
        <a href="https://www.nj.gov/njgin/edata/parcels/" target="_blank" rel="noreferrer">NJGIN parcel source <ExternalLink size={13} aria-hidden="true" /></a>
        <a href="https://data.nj.gov/Reference-Data/NJ-Construction-Permit-Data/w9se-dmra" target="_blank" rel="noreferrer">NJ DCA permit dataset <ExternalLink size={13} aria-hidden="true" /></a>
        <a href="https://www.nj.gov/grc/" target="_blank" rel="noreferrer">NJ OPRA guidance <ExternalLink size={13} aria-hidden="true" /></a>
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
          <p className={styles.eyebrow}>NEW JERSEY · PARCEL, PERMIT AND OFFICIAL RECORD ACCESS</p>
          <h1>New Jersey property records</h1>
          <p>Match an address to NJGIN tax parcels and published NJ DCA construction permits. Access official State inspection portals and prepare a municipality-specific OPRA request for additional property records.</p>
        </header>
        <div className={styles.searchWrap}>
          <SearchForm initialQuery={query} initialRegion="new_jersey" compact />
        </div>
        {!query ? (
          <section className={styles.startNote}>
            <h2>Search a New Jersey address</h2>
            <p>Enter the street address and municipality—for example, 123 Main Street, Fort Lee, NJ 07024.</p>
            <p>Ownr retrieves parcel and published permit information. DCA inspection portals and municipal condition files require separate manual research.</p>
          </section>
        ) : result ? (
          <>
            <section className={styles.resultHeader} aria-live="polite">
              <p className={styles.eyebrow}>SEARCHED ADDRESS</p>
              <h2>{result.query}</h2>
              {result.message && <p className={result.status === "source_unavailable" ? styles.warningText : styles.message}>{result.message}</p>}
              <SourceState result={result} />
              {result.truncated && (
                <p className={styles.warningText}>One or more source responses reached Ownr&apos;s retrieval limit. This is a partial result, not a complete property history.</p>
              )}
            </section>
            <ParcelSection result={result} />
            <PermitSection result={result} />
            <MunicipalSourceAccess result={result} />
            <RecordCoverageNotice result={result} />
            <SourceMethodology result={result} />
          </>
        ) : null}
      </main>
    </>
  );
}
