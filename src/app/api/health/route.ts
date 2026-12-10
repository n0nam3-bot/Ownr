import { NextResponse } from "next/server";
import { APP_RELEASE } from "@/lib/release";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    application: "Ownr",
    release: APP_RELEASE,
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    propertySearch: "not_connected",
    timestamp: new Date().toISOString(),
  });
}
