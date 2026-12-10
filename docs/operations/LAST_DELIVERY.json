{
  "product": "Ownr",
  "delivery_type": "fresh_delta_yonkers_parcel_verification_and_city_record_access",
  "created_on": "2026-12-10",
  "release": "0.9.0-yonkers-parcel-address-lookup",
  "repository": "https://github.com/n0nam3-bot/Ownr",
  "clone_url": "https://github.com/n0nam3-bot/Ownr.git",
  "branch": "main",
  "base_version": "0.8.0-dob-date-normalization-and-record-cards",
  "base_sha": null,
  "base_source": "The latest owner-confirmed 0.8.0 source snapshot was available in the sandbox. A fresh full main SHA could not be independently retrieved. The update is built as a fresh delta on that available snapshot; SHA is informational traceability only.",
  "base_sha_policy": "Informational traceability only. A missing or different SHA must never gate an update, trigger rollback, or require reuse of an older ZIP. Always continue from the latest available owner-confirmed main source state.",
  "pushed_to_github": false,
  "hosting": {
    "platform": "Vercel",
    "production_domain": "https://own-r.vercel.app",
    "owner_reported_live": true,
    "deployment_this_delivery": "awaiting GitHub ZIP import and automatic Vercel production deployment"
  },
  "product_focus": "Free, accountless renter research focused on building complaints and violations. NYC has live HPD/DOB connectors; Yonkers now has parcel verification plus official City record links; New Jersey address discovery is available but condition records are not connected. Ownership research remains deferred.",
  "coverage": {
    "address_autocomplete": [
      "nyc",
      "yonkers",
      "new_jersey"
    ],
    "live_condition_records": [
      "nyc"
    ],
    "parcel_lookup": [
      "yonkers"
    ],
    "city_condition_history_portal_only": [
      "yonkers"
    ],
    "condition_records_pending": [
      "new_jersey"
    ],
    "yonkers_parcel_fields": [
      "SBL",
      "PRINTKEY",
      "SWIS",
      "PROPADDRESS",
      "PROPAPT",
      "PROPCITY",
      "PROPZIP",
      "PROPERTYCLASS",
      "MUNNAME",
      "CITYTOWN_NAME",
      "CITYTOWN_SWIS",
      "STATE",
      "MUN",
      "OBJECTID"
    ],
    "yonkers_privacy_rule": "OWNERNAME and OWNERADDRESS are excluded from the query and result. Ownership research is deferred.",
    "yonkers_property_class": "Translate only New York property class 411 as Apartments using NYS Tax Department guidance. Unknown codes remain unlabelled; property class is not unit count or safety status.",
    "yonkers_city_history": "CitySquared Building Violations Registry is linked, not queried by Ownr. No documented public address-query API or complete supported export has been verified. Housing complaint intake is a new-complaint channel, not historical complaints.",
    "yonkers_city_update_note": "City says registry data is usually updated weekly and inspection data may take up to 21 business days.",
    "nyc_record_presentation": "Preserve 0.8.0 date format MM/DD/YYYY, newest-first sorting, all DOB complaints in one card, and DOB enforcement records in a separate card."
  },
  "changelog": [
    "Added a read-only Yonkers address-to-parcel connector for Westchester County GIS Municipal Tax Parcels, Yonkers feature layer 483.",
    "Returns parcel identifier, print key, SWIS, situs address, apartment/unit field, municipality, ZIP, state, and property-class code where published.",
    "Excludes OWNERNAME and OWNERADDRESS from the API outFields and public renter result; ownership research remains deferred.",
    "Adds safe SQL string quoting, normalized house-number/street matching, common street suffix variants, a 12-second request timeout, 15-minute server cache, and a 20-row result cap with a truncation disclosure.",
    "Translates only verified New York property class 411 to Apartments using the NYS Department of Taxation and Finance reference; unknown codes remain untranslated.",
    "Adds official links to the Yonkers Building Violations Registry/CitySquared, Housing & Buildings, new complaint intake, Online Property Viewer, Westchester parcel map, and NYS property-class reference.",
    "Explains that Yonkers complaint/violation history is not integrated inline because no documented public address-query API or complete supported export has been verified. No scraping or private portal reverse engineering is used.",
    "Discloses the City's usual weekly registry refresh and up-to-21-business-day inspection posting delay.",
    "Adds Yonkers search-result coverage and error states, updates health metadata, registry contract, source catalog, and all affected project/operations documentation.",
    "Preserves NYC HPD/DOB records, plain-language presentation, Bronx borough handling, uniform MM/DD/YYYY dates, DOB record cards, address autocomplete, and New Jersey address discovery."
  ],
  "files": {
    "file_count": 33,
    "updated": [
      "DESIGN.md",
      "HANDOFF.md",
      "MASTER_PROMPT.md",
      "PROJECT_BIBLE.md",
      "PROJECT_MAP.md",
      "README.md",
      "data/sources/catalog.json",
      "docs/README.md",
      "docs/architecture/INVARIANTS.md",
      "docs/architecture/SOURCE_INVENTORY.md",
      "docs/operations/DATA_QUALITY.md",
      "docs/operations/INGESTION.md",
      "docs/operations/LAST_DELIVERY.json",
      "docs/operations/SESSION_RECORDS.md",
      "docs/product/DECISIONS.md",
      "docs/product/ROADMAP.md",
      "package.json",
      "src/app/api/health/route.ts",
      "src/app/globals.css",
      "src/app/page.tsx",
      "src/app/search/page.tsx",
      "src/components/search-form.tsx",
      "src/lib/jurisdictions/policy.ts",
      "src/lib/jurisdictions/registry.ts",
      "src/lib/jurisdictions/yonkers/README.md",
      "src/lib/release.ts",
      "src/lib/search/contract.ts",
      "src/lib/search/service.ts",
      "tests/design-contract.test.mjs",
      "tests/source-catalog.test.mjs"
    ],
    "new": [
      "src/lib/jurisdictions/yonkers/parcels.d.mts",
      "src/lib/jurisdictions/yonkers/parcels.mjs",
      "tests/yonkers-parcels.test.mjs"
    ],
    "deleted": []
  },
  "checks": {
    "node_tests": "73/73 passed",
    "python_zip_importer_tests": "6/6 passed",
    "typescript_tsx_syntax": "20 TypeScript/TSX files transpiled with zero syntax diagnostics; this is syntax verification, not a full typecheck",
    "css_parser": "PostCSS parsed 420 CSS rules without errors",
    "json_validation": "package.json and source catalog parsed successfully; delivery manifest validated after generation",
    "yonkers_connector_tests": "Address parsing, suffix variants, safe ArcGIS filter, renter-only outFields, parcel normalization, property-class translation, no-match and source failure tests passed",
    "arcgis_source_metadata": "Official Westchester County GIS layer 483 metadata reviewed; feature layer advertises Query capability and JSON/GeoJSON support. A live address query was not verified from this sandbox.",
    "city_records_verification": "Official Yonkers Building Violations Registry and Housing Code Enforcement pages reviewed. CitySquared portal is linked by the City; no documented public address-query API or complete supported export was verified.",
    "git_diff_check": "passed in a clean 0.8.0 repository import simulation; git diff --cached --check reported no whitespace errors",
    "archive_integrity": "passed; final archive contains exactly 33 manifest entries and passed ZIP CRC validation",
    "import_simulation": "passed; scripts/import_zip.py extracted exactly 33/33 manifest files, removed the uploaded ZIP, preserved uploads/.gitkeep, and the staged file list exactly matched the manifest",
    "nextjs_typecheck_and_build": "not verified; application dependencies are not installed in this sandbox",
    "live_yonkers_arcgis_query": "not verified in this sandbox or production Vercel; source remains in_progress",
    "vercel_deployment": "pending GitHub ZIP import and automatic production deployment",
    "workflow_changes": "none; installed GitHub Actions workflow excluded"
  },
  "outstanding_verification": [
    "Upload the ZIP to uploads/ and confirm the existing GitHub Actions workflow imports it into main.",
    "Confirm Vercel builds and deploys the imported commit to https://own-r.vercel.app.",
    "Run representative Yonkers address lookups against the county ArcGIS layer from the deployed Vercel application and validate parcel IDs, locality, ZIP, property-class values, caching, timeout, and error handling.",
    "Only mark the Yonkers parcel source connected after live deployment and freshness behavior are confirmed.",
    "Find or request an officially documented public API or supported complete export for CitySquared building complaints and violations. Do not scrape or reverse engineer the portal.",
    "Keep New Jersey condition-record connectors and cross-jurisdiction building history on the roadmap."
  ],
  "delivery_archive": {
    "filename": "Ownr-Yonkers-Parcel-Lookup-0.9.0-2026-12-10.zip",
    "entry_count": 33,
    "contains_workflow_files": false,
    "contains_upload_archives": false,
    "contains_generated_build_or_cache_files": false,
    "paths": "repository-relative; no wrapping folder",
    "crc_validation": "passed",
    "import_simulation": "passed; exact 33/33 manifest match"
  }
}
