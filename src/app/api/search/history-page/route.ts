import { NextResponse } from "next/server";
import { getPropertyHistoryPage, type HistoryPageSource } from "@/lib/search/history-pagination.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedSources = new Set<HistoryPageSource>([
  "hpd_violations",
  "hpd_complaints",
  "dob_complaints",
  "dob_enforcement",
]);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "A valid JSON request is required." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "The history-page request is invalid." }, { status: 400 });
  }
  const payload = body as Record<string, unknown>;
  const query = typeof payload.query === "string" ? payload.query.trim() : "";
  const source = typeof payload.source === "string" && allowedSources.has(payload.source as HistoryPageSource)
    ? payload.source as HistoryPageSource
    : null;
  const offset = Number(payload.offset);
  const buildingId = typeof payload.buildingId === "string" ? payload.buildingId : null;
  if (!source || query.length < 4 || query.length > 220 || !Number.isInteger(offset)) {
    return NextResponse.json({ message: "The requested history page is invalid." }, { status: 400 });
  }

  let result: Awaited<ReturnType<typeof getPropertyHistoryPage>>;
  try {
    result = await getPropertyHistoryPage({ query, source, offset, buildingId });
  } catch {
    return NextResponse.json({ message: "The agency could not complete this history request. Please retry." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
  if (!result.ok) {
    return NextResponse.json({ message: result.message }, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return NextResponse.json(result, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
