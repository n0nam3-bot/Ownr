import { NextResponse } from "next/server";
import { filterAddressSuggestions, normalizePhotonFeatures } from "@/lib/geocoding/photon.mjs";
import type { AddressRegion } from "@/lib/geocoding/photon.mjs";

export const runtime = "nodejs";
export const revalidate = 60;

const PHOTON_URL = "https://photon.komoot.io/api/";
const REGION_BOUNDS = "-75.6,38.8,-73.5,42.0";
const cacheHeaders = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const query = searchParams.get("q")?.trim().replace(/\s+/g, " ") ?? "";
  const requestedRegion = searchParams.get("region") ?? "all";
  const region: "all" | AddressRegion = requestedRegion === "nyc" || requestedRegion === "yonkers" || requestedRegion === "new_jersey"
    ? requestedRegion
    : "all";
  if (query.length < 4) {
    return NextResponse.json({ suggestions: [], status: "too_short" }, { headers: cacheHeaders });
  }
  if (query.length > 120) {
    return NextResponse.json({ suggestions: [], status: "invalid_query" }, { status: 400 });
  }

  const url = new URL(PHOTON_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("countrycode", "US");
  url.searchParams.set("bbox", REGION_BOUNDS);
  url.searchParams.set("lat", "40.72");
  url.searchParams.set("lon", "-74.00");
  url.searchParams.set("zoom", "8");
  url.searchParams.set("layer", "house");
  url.searchParams.set("limit", "16");
  url.searchParams.set("lang", "en");

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/geo+json, application/json",
        "User-Agent": "Ownr/0.7 (https://own-r.vercel.app; address suggestions)",
      },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4500),
    });

    if (!response.ok) {
      return NextResponse.json({ suggestions: [], status: "provider_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }

    const payload = await response.json() as { features?: unknown[] };
    const suggestions = filterAddressSuggestions(normalizePhotonFeatures(payload.features ?? []), region);
    return NextResponse.json({ suggestions, status: "ok" }, { headers: cacheHeaders });
  } catch {
    // Manual address entry remains available if the optional geocoder is unavailable.
    return NextResponse.json({ suggestions: [], status: "provider_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
