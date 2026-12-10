import { NextResponse } from "next/server";
import { APP_RELEASE } from "@/lib/release";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    application: "Ownr",
    release: APP_RELEASE,
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    propertySearch: {
      status: "configured_unverified",
      mode: "read_only",
      sources: ["NYC HPD", "NYC DOB", "Westchester County Yonkers parcel layer"],
    },
    supportedJurisdictions: ["nyc", "yonkers"],
    liveConditionRecordJurisdictions: ["nyc"],
    parcelLookupJurisdictions: ["yonkers"],
    addressAutocompleteJurisdictions: ["nyc", "yonkers", "new_jersey"],
    conditionRecordPortalOnlyJurisdictions: ["yonkers"],
    plannedConditionRecordJurisdictions: ["new_jersey"],
    addressSuggestions: { provider: "Photon / OpenStreetMap", status: "best_effort" },
    freePublicSearch: true,
    timestamp: new Date().toISOString(),
  });
}
