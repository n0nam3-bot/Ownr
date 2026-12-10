import { NextResponse } from "next/server";
import { getSearchErrorMessage, runPropertySearch } from "@/lib/search/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const regions = new Set(["all", "nyc", "yonkers", "new_jersey"]);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "invalid_request", message: "A valid JSON request body is required.", results: [] }, { status: 400 });
  }

  const payload = body as { query?: unknown; region?: unknown } | null;
  const query = typeof payload?.query === "string" ? payload.query.trim() : "";
  const region = typeof payload?.region === "string" ? payload.region : "all";
  if (query.length < 3 || query.length > 220) {
    return NextResponse.json({ status: "invalid_request", message: "Enter a search between 3 and 220 characters.", results: [] }, { status: 400 });
  }
  if (!regions.has(region)) {
    return NextResponse.json({ status: "invalid_request", message: "Select a supported search region.", results: [] }, { status: 400 });
  }

  try {
    const result = await runPropertySearch(query, region as "all" | "nyc" | "yonkers" | "new_jersey");
    return NextResponse.json(result, { status: result.status === "invalid_query" ? 422 : 200 });
  } catch (error) {
    return NextResponse.json({ status: "source_unavailable", message: getSearchErrorMessage(error), results: [] }, { status: 503 });
  }
}
