import { NextResponse } from "next/server";
import { CONNECTORS_NOT_READY_MESSAGE } from "@/lib/search/contract";

export const runtime = "nodejs";

export async function POST() {
  return NextResponse.json(
    {
      status: "not_connected",
      code: "PROPERTY_CONNECTORS_NOT_READY",
      message: CONNECTORS_NOT_READY_MESSAGE,
      results: [],
    },
    { status: 501 },
  );
}
