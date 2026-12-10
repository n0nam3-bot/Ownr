{
  "product": "Ownr",
  "delivery_type": "fresh_delta_dob_date_normalization_and_chronological_record_cards",
  "created_on": "2026-12-10",
  "release": "0.8.0-dob-date-normalization-and-record-cards",
  "repository": "https://github.com/n0nam3-bot/Ownr",
  "clone_url": "https://github.com/n0nam3-bot/Ownr.git",
  "branch": "main",
  "base_version": "0.7.4-borough-id-and-plain-language-reader",
  "base_sha": null,
  "base_source": "Reconstructed the latest owner-confirmed 0.7.4 source baseline by applying the prior bootstrap and successful delivery archives in release order. A fresh full main SHA could not be independently retrieved in this sandbox. The SHA is informational traceability only and is never an import gate.",
  "base_sha_policy": "Informational traceability only. A missing or different SHA must never gate an update, trigger rollback, or require reuse of an older ZIP. Always continue from the latest available owner-confirmed main source state.",
  "pushed_to_github": false,
  "hosting": {
    "platform": "Vercel",
    "production_domain": "https://own-r.vercel.app",
    "owner_reported_live": true,
    "deployment_this_delivery": "awaiting upload to GitHub and automatic Vercel production deployment"
  },
  "product_focus": "Free, accountless renter research focused on building complaints and violations. Ownership research remains deferred.",
  "coverage": {
    "address_autocomplete": [
      "nyc",
      "yonkers",
      "new_jersey"
    ],
    "live_building_condition_records": [
      "nyc"
    ],
    "condition_records_pending": [
      "yonkers",
      "new_jersey"
    ],
    "record_groups": {
      "dob_complaints": "One dedicated card containing all returned complaint reports, sorted newest first.",
      "dob_enforcement": "One dedicated card containing BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses, sorted newest first. Distinct source record types and overlap caveats are retained."
    },
    "date_display": "All visitor-facing record dates are formatted MM/DD/YYYY. Supported source formats include MMM D, YYYY, compact YYYYMMDD, ISO date/timestamps, and US slash/hyphen dates. The same calendar-date parser drives sorting.",
    "source_text_display": "Available original agency descriptions and relevant fields are shown inline. Generic explanatory boilerplate is stated once at the card level; long methodology/source caveats are collapsed separately.",
    "borough_resolution": "HPD numeric boroid: 1=Manhattan, 2=Bronx, 3=Brooklyn, 4=Queens, 5=Staten Island; then explicit borough/county or validated ZIP. Generic New York/New York City localities are ambiguous and never normalize directly to Manhattan. Missing evidence displays Borough not confirmed.",
    "address_geocoder": "Photon / OpenStreetMap best-effort public demo endpoint; manual entry remains available"
  },
  "changelog": [
    "Added a shared date parser/formatter for month-name dates (for example Mar 3, 2018), compact DOB dates (for example 19940609), ISO dates/timestamps, and US slash/hyphen dates.",
    "Normalized all visitor-facing HPD/DOB record dates to MM/DD/YYYY, including inspection, complaint, issue, service, hearing, disposition, and cycle-end dates.",
    "Used the same parsed calendar date for display and newest-first ordering, so raw YYYYMMDD date strings are not left unformatted or incorrectly sorted.",
    "Kept all DOB complaint records together in one dedicated full-width DOB complaints card.",
    "Grouped BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses in one separate full-width DOB enforcement card while preserving each source type.",
    "Sorted every complaint and enforcement entry newest to oldest across mixed date formats.",
    "Kept all available agency descriptions, statuses, record dates, and relevant dates/details visible inline; removed dependence on a See original agency record click.",
    "Condensed generic DOB record explanations into short type labels and card-level notes instead of repeating the same sentence on every penalty row.",
    "Removed duplicate severity/type details where those values were already shown in the record summary.",
    "Collapsed long methodology/source caveats separately from the actual records.",
    "Display an unknown count instead of zero when all sources in a DOB card are unavailable; partial results are marked incomplete.",
    "Added regression coverage for mixed month-name/compact/ISO date formats, formatting, newest-first sorting, two-card grouping, inline descriptions, and collapsed methodology."
  ],
  "files": {
    "file_count": 25,
    "updated": [
      "DESIGN.md",
      "HANDOFF.md",
      "MASTER_PROMPT.md",
      "PROJECT_BIBLE.md",
      "PROJECT_MAP.md",
      "README.md",
      "docs/architecture/INVARIANTS.md",
      "docs/architecture/SOURCE_INVENTORY.md",
      "docs/operations/LAST_DELIVERY.json",
      "docs/operations/SESSION_RECORDS.md",
      "docs/product/DECISIONS.md",
      "docs/product/ROADMAP.md",
      "package.json",
      "src/app/globals.css",
      "src/app/search/page.tsx",
      "src/lib/jurisdictions/nyc/dob.mjs",
      "src/lib/jurisdictions/nyc/plain-language.mjs",
      "src/lib/release.ts",
      "tests/design-contract.test.mjs",
      "tests/nyc-dob.test.mjs",
      "tests/plain-language.test.mjs"
    ],
    "new": [
      "src/lib/date-format.d.mts",
      "src/lib/date-format.mjs",
      "tests/date-format.test.mjs",
      "tests/dob-presentation.test.mjs"
    ],
    "deleted": []
  },
  "checks": {
    "node_tests": "62/62 passed",
    "python_zip_importer_tests": "6/6 passed",
    "typescript_tsx_syntax": "20 TypeScript/TSX files transpiled with zero syntax diagnostics",
    "css_parser": "PostCSS parsed 401 CSS rules with no errors",
    "date_format_tests": "Month-name, compact YYYYMMDD, ISO, US slash/hyphen, invalid-date, and newest-first tests passed",
    "json_validation": "package.json, source catalog, and delivery manifest parsed successfully",
    "git_diff_check": "passed in a clean repository import simulation; git diff --cached --check reported no whitespace errors",
    "archive_integrity": "passed; final archive verified with unzip -t and ZIP CRC validation",
    "import_simulation": "passed; scripts/import_zip.py extracted exactly 25/25 manifest entries, removed the uploaded ZIP, preserved uploads/.gitkeep, and the staged file list exactly matched the manifest",
    "nextjs_typecheck_and_build": "not verified; full Next.js/React dependencies were not installed in this sandbox",
    "live_government_api_queries": "not verified in a production browser during this task",
    "production_visual_qa": "not verified in a deployed browser during this task",
    "vercel_deployment": "pending GitHub import and automatic production deployment",
    "workflow_changes": "none; installed GitHub Actions workflow excluded"
  },
  "outstanding_verification": [
    "Upload the delta ZIP to uploads/ and confirm GitHub Actions imports it into main.",
    "Confirm Vercel builds and deploys the imported commit to https://own-r.vercel.app.",
    "Verify representative DOB complaints and enforcement records against live NYC Open Data responses.",
    "Confirm live results display all dates as MM/DD/YYYY and sort the combined enforcement card newest first.",
    "Confirm the inline source descriptions and compact card layout on mobile and desktop.",
    "Continue implementing Yonkers and New Jersey building-condition connectors; their address autocomplete does not indicate connected condition records."
  ],
  "delivery_archive": {
    "filename": "Ownr-DOB-Date-Normalization-Record-Cards-0.8.0-2026-12-10.zip",
    "entry_count": 25,
    "contains_workflow_files": false,
    "contains_upload_archives": false,
    "contains_generated_build_or_cache_files": false,
    "paths": "repository-relative; no wrapping folder",
    "crc_validation": "passed"
  }
}
