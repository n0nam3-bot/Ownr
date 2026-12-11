import { NextResponse } from "next/server";
import { filterAddressSuggestions, normalizePhotonFeatures } from "@/lib/geocoding/photon.mjs";
import type { AddressRegion, AddressSuggestion } from "@/lib/geocoding/photon.mjs";
import { stripSubaddressDetails } from "@/lib/geocoding/subaddress-normalize.mjs";
import {
  matchesNewJerseyAddressSuggestion,
  normalizeNewJerseyGeocoderSuggestions,
  stripNewJerseyUnitDetails,
} from "@/lib/geocoding/new-jersey-address.mjs";

export const runtime = "nodejs";
export const revalidate = 60;

const PHOTON_URL = "https://photon.komoot.io/api/";
const NJ_GEOCODER_SUGGEST_URL = "https://geo.nj.gov/arcgis/rest/services/Tasks/NJ_Geocode/GeocodeServer/suggest";
const REGION_BOUNDS = "-75.6,38.8,-73.5,42.0";
const cacheHeaders = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

type SuggestionRequest = { suggestions: AddressSuggestion[]; ok: boolean };

async function requestNewJerseySuggestions(query: string, region: "all" | AddressRegion): Promise<SuggestionRequest> {
  const parentAddress = stripNewJerseyUnitDetails(query);
  const url = new URL(NJ_GEOCODER_SUGGEST_URL);
  url.searchParams.set("text", parentAddress);
  url.searchParams.set("maxSuggestions", "8");
  url.searchParams.set("f", "json");
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw new Error("NJ_Geocode suggestions unavailable");
  const payload = await response.json() as { suggestions?: unknown[]; error?: unknown };
  if (payload.error) throw new Error("NJ_Geocode returned an error");
  return {
    suggestions: normalizeNewJerseyGeocoderSuggestions(payload.suggestions ?? [], parentAddress, {
      requireLocalityInQuery: region === "all",
    }),
    ok: true,
  };
}

async function requestPhotonSuggestions(query: string, region: "all" | AddressRegion): Promise<SuggestionRequest> {
  const lookupQuery = region === "new_jersey" ? stripNewJerseyUnitDetails(query) : query;
  const url = new URL(PHOTON_URL);
  url.searchParams.set("q", lookupQuery);
  url.searchParams.set("countrycode", "US");
  url.searchParams.set("bbox", REGION_BOUNDS);
  url.searchParams.set("lat", "40.72");
  url.searchParams.set("lon", "-74.00");
  url.searchParams.set("zoom", "8");
  url.searchParams.set("layer", "house");
  url.searchParams.set("limit", "16");
  url.searchParams.set("lang", "en");
  const response = await fetch(url, {
    headers: {
      Accept: "application/geo+json, application/json",
      "User-Agent": "Ownr/0.12 (https://own-r.vercel.app; address suggestions)",
    },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw new Error("Photon suggestions unavailable");
  const payload = await response.json() as { features?: unknown[] };
  return {
    suggestions: filterAddressSuggestions(normalizePhotonFeatures(payload.features ?? []), region),
    ok: true,
  };
}

function mergeSuggestions(...groups: AddressSuggestion[][]) {
  const seen = new Set<string>();
  const merged: AddressSuggestion[] = [];
  for (const group of groups) {
    for (const suggestion of group) {
      const key = `${suggestion.regionId}|${suggestion.label.toLowerCase().replace(/\s+/g, " ")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(suggestion);
    }
  }
  return merged.slice(0, 8);
}

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const submittedQuery = searchParams.get("q")?.trim().replace(/\s+/g, " ") ?? "";
  const query = stripSubaddressDetails(submittedQuery);
  const requestedRegion = searchParams.get("region") ?? "all";
  const region: "all" | AddressRegion = requestedRegion === "nyc" || requestedRegion === "yonkers" || requestedRegion === "new_jersey"
    ? requestedRegion
    : "all";
  if (query.length < 4) {
    return NextResponse.json({ suggestions: [], status: "too_short" }, { headers: cacheHeaders });
  }
  if (query.length > 220) {
    return NextResponse.json({ suggestions: [], status: "invalid_query" }, { status: 400 });
  }

  const njPromise: Promise<SuggestionRequest> = region === "all" || region === "new_jersey"
    ? requestNewJerseySuggestions(query, region).catch(() => ({ suggestions: [], ok: false }))
    : Promise.resolve({ suggestions: [], ok: true });
  const photonPromise = requestPhotonSuggestions(query, region).catch(() => ({ suggestions: [], ok: false }));
  const [nj, photon] = await Promise.all([njPromise, photonPromise]);
  const photonSuggestions = region === "all"
    ? photon.suggestions.filter((suggestion) => suggestion.regionId !== "new_jersey" || matchesNewJerseyAddressSuggestion(suggestion, query))
    : photon.suggestions;
  const suggestions = mergeSuggestions(nj.suggestions, photonSuggestions);
  if (!nj.ok && !photon.ok) {
    return NextResponse.json(
      { suggestions: [], status: "provider_unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(
    { suggestions, status: nj.ok && photon.ok ? "ok" : "partial" },
    { headers: cacheHeaders },
  );
}
