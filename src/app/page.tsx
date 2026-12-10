import { SiteHeader } from "@/components/site-header";
import { SearchForm } from "@/components/search-form";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="home-main">
        <section className="home-search-section">
          <div className="page-shell home-search-shell">
            <div className="home-copy">
              <h1>Search building records</h1>
              <p>Enter a street address to review public housing complaints and building violations.</p>
            </div>
            <div className="home-search-form">
              <SearchForm />
            </div>
            <p className="home-coverage-line">NYC has live HPD/DOB records; Yonkers has parcel lookup and City record links; New Jersey has address lookup only.</p>
          </div>
        </section>
      </main>
    </>
  );
}
