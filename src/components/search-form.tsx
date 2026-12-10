"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

type SearchFormProps = {
  initialQuery?: string;
  compact?: boolean;
};

export function SearchForm({ initialQuery = "", compact = false }: SearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim().replace(/\s+/g, " ");
    if (trimmed.length < 5) {
      setError("Enter a house number and street name. Add the borough or ZIP code when you know it.");
      return;
    }

    setError("");
    const params = new URLSearchParams({ q: trimmed, region: "nyc" });
    router.push(`/search?${params.toString()}`);
  }

  return (
    <form
      className={`search-form${compact ? " search-form-compact" : ""}`}
      id={compact ? "search-again" : "search"}
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search NYC building records"
    >
      <div className="search-field-heading">
        <label htmlFor={compact ? "property-query-compact" : "property-query"}>Building address</label>
        <span className="search-region">New York City</span>
      </div>
      <div className="search-entry-row">
        <div className="search-input-wrap">
          <Search className="search-symbol" size={19} strokeWidth={1.8} aria-hidden="true" />
          <input
            id={compact ? "property-query-compact" : "property-query"}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (error) setError("");
            }}
            placeholder="123 Main Street, Brooklyn, NY 11201"
            autoComplete="street-address"
            autoCapitalize="words"
            spellCheck={false}
            minLength={5}
            maxLength={220}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={`${compact ? "property-query-compact" : "property-query"}-help`}
          />
        </div>
        <button className="search-submit" type="submit">
          <span>Search records</span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="search-form-foot">
        <p
          className={error ? "search-error" : "search-helper"}
          id={`${compact ? "property-query-compact" : "property-query"}-help`}
          role={error ? "alert" : undefined}
        >
          {error || "Use the street number and name. Borough or ZIP helps narrow the match."}
        </p>
        {!compact && <span className="free-note">Free. No account required.</span>}
      </div>
    </form>
  );
}
