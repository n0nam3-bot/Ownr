"use client";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, MapPin, Search } from "lucide-react";
import type { AddressSuggestion } from "@/lib/geocoding/photon.mjs";
import { inferRegionFromAddress } from "@/lib/geocoding/photon.mjs";
import { hasSubaddressDetails, stripSubaddressDetails } from "@/lib/geocoding/subaddress-normalize.mjs";
import { matchesNewJerseyAddressSuggestion } from "@/lib/geocoding/new-jersey-address.mjs";
import { shouldResetAreaToAutomatic } from "@/lib/geocoding/address-area-reset.mjs";
import type { SearchRegion } from "@/lib/search/service";
type SearchFormProps = {
  initialQuery?: string;
  initialRegion?: SearchRegion;
  compact?: boolean;
};

const regionOptions: { value: SearchRegion; label: string }[] = [
  { value: "all", label: "Automatic area detection" },
  { value: "nyc", label: "New York City · HPD/DOB records" },
  { value: "yonkers", label: "Yonkers · parcel lookup + city portal" },
  { value: "new_jersey", label: "New Jersey · parcel + permit history" },
];
export function SearchForm({ initialQuery = "", initialRegion = "all", compact = false }: SearchFormProps) {
  const router = useRouter();
  const listId = useId();
  const inputId = compact ? "property-query-compact" : "property-query";
  const regionId = compact ? "search-region-compact" : "search-region";
  const [query, setQuery] = useState(initialQuery);
  const [region, setRegion] = useState<SearchRegion>(initialRegion);
  const [regionMode, setRegionMode] = useState<"auto" | "manual" | "suggestion">(initialRegion === "all" ? "auto" : "manual");
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsUnavailable, setSuggestionsUnavailable] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const submitLock = useRef(false);
  const transitionStarted = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = isSubmitting || isPending;
  useEffect(() => {
    setQuery(initialQuery);
    setRegion(initialRegion);
    setRegionMode(initialRegion === "all" ? "auto" : "manual");
    setSuggestions([]);
    setSuggestionsOpen(false);
    setError("");
  }, [initialQuery, initialRegion]);
  useEffect(() => {
    const value = query.trim();
    const buildingQuery = stripSubaddressDetails(value);
    if (!suggestionsOpen || buildingQuery.length < 4) {
      setSuggestions([]);
      setSuggestionsLoading(false);
      setSuggestionsUnavailable(false);
      return;
    }
    const controller = new AbortController();
    const suggestedRegion = regionMode === "auto" ? inferRegionFromAddress(buildingQuery) : region;
    setSuggestionsLoading(true);
    setSuggestionsUnavailable(false);
    const timeout = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: buildingQuery, region: suggestedRegion });
        const response = await fetch(`/api/address-suggestions?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Address suggestions are unavailable.");
        const payload = await response.json() as { suggestions?: AddressSuggestion[] };
        if (!controller.signal.aborted) {
          setSuggestions(Array.isArray(payload.suggestions) ? payload.suggestions : []);
          setActiveIndex(-1);
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setSuggestionsUnavailable(true);
        }
      } finally {
        if (!controller.signal.aborted) setSuggestionsLoading(false);
      }
    }, 420);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, suggestionsOpen, region, regionMode]);
  useEffect(() => {
    if (isPending) {
      transitionStarted.current = true;
      return;
    }
    if (transitionStarted.current) {
      transitionStarted.current = false;
      setIsSubmitting(false);
      submitLock.current = false;
    }
  }, [isPending]);
  function selectSuggestion(suggestion: AddressSuggestion) {
    setQuery(suggestion.label);
    setRegion(suggestion.regionId);
    setRegionMode("suggestion");
    setSuggestions([]);
    setSuggestionsOpen(false);
    setSuggestionsUnavailable(false);
    setActiveIndex(-1);
    setError("");
    inputRef.current?.focus();
  }
  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setSuggestionsOpen(true);
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((current) => current <= 0 ? suggestions.length - 1 : current - 1);
    } else if (event.key === "Enter" && activeIndex >= 0 && suggestions[activeIndex]) {
      event.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
    } else if (event.key === "Escape") {
      setSuggestionsOpen(false);
      setActiveIndex(-1);
    }
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current || busy) return;
    const trimmed = query.trim().replace(/\s+/g, " ");
    const buildingQuery = stripSubaddressDetails(trimmed);
    if (buildingQuery.length < 5) {
      setError("Enter a building number and street name.");
      inputRef.current?.focus();
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    setError("");
    setSuggestionsOpen(false);
    let targetRegion = regionMode === "auto" ? inferRegionFromAddress(buildingQuery) : region;
    let searchQuery = buildingQuery;
    // A complete NJ address often omits the state abbreviation. Resolve it
    // against the official NJ geocoder before falling back to the NYC route.
    if (regionMode === "auto" && targetRegion === "all") {
      let njSuggestion = suggestions.find((suggestion) => matchesNewJerseyAddressSuggestion(suggestion, buildingQuery));
      if (!njSuggestion) {
        try {
          const params = new URLSearchParams({ q: buildingQuery, region: "all" });
          const response = await fetch(`/api/address-suggestions?${params.toString()}`, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(5200),
          });
          if (response.ok) {
            const payload = await response.json() as { suggestions?: AddressSuggestion[] };
            njSuggestion = Array.isArray(payload.suggestions)
              ? payload.suggestions.find((suggestion) => matchesNewJerseyAddressSuggestion(suggestion, buildingQuery))
              : undefined;
          }
        } catch {
          // Keep manual entry available; a geocoder outage must not block search.
        }
      }
      if (njSuggestion) {
        targetRegion = "new_jersey";
        searchQuery = njSuggestion.label;
      }
    }
    // Every jurisdiction searches the parent building; public records are not unit-specific.
    searchQuery = stripSubaddressDetails(searchQuery);
    const params = new URLSearchParams({ q: searchQuery, region: targetRegion });
    const destination = targetRegion === "new_jersey" ? "/new-jersey-search" : "/search";
    startTransition(() => router.push(`${destination}?${params.toString()}`));
  }
  function handleQueryChange(value: string) {
    setQuery(value);
    setSuggestionsOpen(true);
    setSuggestionsUnavailable(false);
    setActiveIndex(-1);
    if (shouldResetAreaToAutomatic(query, value, regionMode)) {
      setRegion("all");
      setRegionMode("auto");
    }
    if (error) setError("");
  }

  function handleRegionChange(value: SearchRegion) {
    setRegion(value);
    setRegionMode(value === "all" ? "auto" : "manual");
  }
  const showSuggestions = suggestionsOpen && query.trim().length >= 4;
  const unitDetailsDetected = hasSubaddressDetails(query);
  return (
    <form
      className={`search-form${compact ? " search-form-compact" : ""}`}
      id={compact ? "search-again" : "search"}
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search building addresses in New York City, Yonkers, and New Jersey"
      aria-busy={busy}
    >
      <div className="search-field-heading">
        <label htmlFor={inputId}>Building address</label>
        <div className="search-area-picker">
          <label htmlFor={regionId}>Area</label>
          <select id={regionId} value={region} onChange={(event) => handleRegionChange(event.target.value as SearchRegion)} disabled={busy}>
            {regionOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
      </div>
      <div className="search-entry-row">
        <div className="search-address-area">
          <div className="search-input-wrap">
            <Search className="search-symbol" size={18} strokeWidth={1.8} aria-hidden="true" />
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              onFocus={() => setSuggestionsOpen(true)}
              onBlur={() => setSuggestionsOpen(false)}
              onKeyDown={handleInputKeyDown}
              placeholder="Start typing a street address"
              autoComplete="street-address"
              autoCapitalize="words"
              spellCheck={false}
              minLength={5}
              maxLength={220}
              required
              disabled={busy}
              aria-invalid={Boolean(error)}
              aria-describedby={`${inputId}-help`}
              aria-autocomplete="list"
              aria-expanded={showSuggestions && (suggestions.length > 0 || suggestionsLoading || suggestionsUnavailable || query.trim().length >= 5)}
              aria-controls={`${listId}-options`}
              aria-activedescendant={activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
            />
          </div>
          {showSuggestions && (suggestionsLoading || suggestions.length > 0 || suggestionsUnavailable || (query.trim().length >= 5 && !suggestionsLoading)) && (
            <div className="address-suggestions" id={`${listId}-options`} role="listbox" aria-label="Address suggestions">
              {unitDetailsDetected && (
                <p className="suggestion-message" role="status">Apartment, unit, suite, room, and floor details are omitted for building-level searches in NYC, Yonkers, and New Jersey. Suggestions refer to the main building address, not an individual apartment.</p>
              )}
              {suggestionsLoading && (
                <div className="suggestion-message" role="status"><LoaderCircle className="search-spinner" size={15} /> Finding addresses…</div>
              )}
              {!suggestionsLoading && suggestions.map((suggestion, index) => (
                <button
                  className={`address-suggestion${activeIndex === index ? " is-active" : ""}`}
                  key={suggestion.id}
                  id={`${listId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === index}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => selectSuggestion(suggestion)}
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span className="address-suggestion-copy"><strong>{suggestion.streetAddress}</strong><span>{suggestion.locality}, {suggestion.stateCode}{suggestion.postcode ? ` ${suggestion.postcode}` : ""}</span></span>
                  <span className="address-suggestion-region">{suggestion.regionLabel}</span>
                </button>
              ))}
              {!suggestionsLoading && suggestionsUnavailable && <p className="suggestion-message">Address suggestions are temporarily unavailable. You can enter the address manually.</p>}
              {!suggestionsLoading && !suggestionsUnavailable && suggestions.length === 0 && query.trim().length >= 5 && <p className="suggestion-message">No matching address suggestion was returned. Check the spelling or enter the address manually.</p>}
            </div>
          )}
        </div>
        <button className="search-submit" type="submit" disabled={busy} aria-live="polite">
          {busy ? <><LoaderCircle className="search-spinner" size={17} aria-hidden="true" /><span>Searching…</span></> : <><span>Search records</span><ArrowRight size={17} aria-hidden="true" /></>}
        </button>
      </div>
      <div className="search-form-foot">
        {error ? <p className="search-error" id={`${inputId}-help`} role="alert">{error}</p> : <span id={`${inputId}-help`} className="visually-hidden">Address suggestions appear as you type. You can also enter the full address manually.</span>}
        <a className="geocoder-attribution" href="https://www.nj.gov/njgin/edata/geocoding/" target="_blank" rel="noreferrer">NJGIN geocoder</a>
        <a className="geocoder-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      </div>
    </form>
  );
}
