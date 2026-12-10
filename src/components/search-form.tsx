"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";

const regions = [
  { value: "all", label: "All available areas (NYC live now)" },
  { value: "nyc", label: "New York City" },
  { value: "yonkers", label: "Yonkers" },
  { value: "new_jersey", label: "New Jersey" },
];

export function SearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("nyc");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setError("Enter at least 3 characters to start a search.");
      return;
    }
    setError("");
    const params = new URLSearchParams({ q: trimmed, region });
    router.push(`/search?${params.toString()}`);
  }

  return (
    <form className="search-card" id="search" onSubmit={handleSubmit}>
      <div className="search-input-wrap">
        <Search className="search-symbol" size={21} strokeWidth={1.8} />
        <label className="visually-hidden" htmlFor="property-query">
          Building street address with house number and street name
        </label>
        <input
          id="property-query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Enter a building address (street, borough, ZIP)"
          autoComplete="off"
        />
      </div>
      <div className="search-divider" />
      <div className="region-select-wrap">
        <SlidersHorizontal size={17} />
        <label className="visually-hidden" htmlFor="region-select">Search region</label>
        <select id="region-select" value={region} onChange={(event) => setRegion(event.target.value)}>
          {regions.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </select>
      </div>
      <button className="search-submit" type="submit" aria-label="Search Ownr">
        Search <ArrowRight size={17} />
      </button>
      {error && <p className="search-error" role="alert">{error}</p>}
    </form>
  );
}
