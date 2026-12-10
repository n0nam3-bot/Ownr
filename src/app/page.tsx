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
            <p className="home-coverage-line">Address suggestions cover New York City, Yonkers, and New Jersey; live building-condition records are currently NYC HPD and DOB only.</p>
          </div>
        </section>
      </main>
    </>
  );
}
