{
  "product": "Ownr",
  "delivery_type": "fresh_delta_borough_label_correction_and_renter_plain_language_cleanup",
  "created_on": "2026-12-10",
  "release": "0.7.4-borough-id-and-plain-language-reader",
  "repository": "https://github.com/n0nam3-bot/Ownr",
  "clone_url": "https://github.com/n0nam3-bot/Ownr.git",
  "branch": "main",
  "base_version": "0.7.2-cross-region-typeahead-polish",
  "base_sha": null,
  "base_source": "The latest owner-confirmed source snapshot available in this sandbox was the successful 0.7.2 delivery. It is the local repository baseline used to reconstruct all changes since that release. A fresh clone/full main SHA could not be independently retrieved during this task. SHA is informational only and never gates a new delivery.",
  "base_sha_policy": "Informational traceability only. A missing or different SHA must never gate an update, trigger rollback, or require reuse of an older ZIP. Always continue from the latest available owner-confirmed source state.",
  "pushed_to_github": false,
  "hosting": {
    "platform": "Vercel",
    "production_domain": "https://own-r.vercel.app",
    "owner_reported_live": true,
    "deployment_this_delivery": "awaiting upload to GitHub and Vercel automatic production deployment"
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
    "borough_resolution": "HPD numeric boroid 1=Manhattan, 2=Bronx, 3=Brooklyn, 4=Queens, 5=Staten Island; then explicit borough/county or validated ZIP. Generic New York/New York City localities are ambiguous and never normalize directly to Manhattan. Missing evidence displays Borough not confirmed.",
    "address_geocoder": "Photon / OpenStreetMap best-effort public demo endpoint; manual entry remains available"
  },
  "changelog": [
    "Normalized HPD borough identifiers using the official numeric boroid map and ensured generic New York/New York City locality cannot be interpreted as Manhattan by itself.",
    "Kept explicit borough/county data ahead of generic locality and used validated ZIP inference only when the source borough ID is absent.",
    "If a property record lacks enough evidence to identify its borough, display Borough not confirmed rather than guessing.",
    "Kept Bronx borough resolution consistent across HPD building search, daily violation/complaint fallback, Photon address suggestions, and visitor-facing property headings.",
    "Simplified every HPD and DOB condition row to one plain-English explanation without repeating technical subheadings.",
    "Moved record identifiers and raw agency codes into the optional original-record disclosure or secondary building details rather than the primary visitor view.",
    "Reworded visible labels for Class B/Class C counts, complaint counts, housing-code sections, and HPD/DOB agency names in everyday language.",
    "Preserved distinction between complaints, confirmed HPD violations, DOB complaints, penalties, safety records, and OATH/ECB summonses.",
    "Preserved original source wording, official source links, record dates, agency status, and caveats that public records are historical rather than a current inspection.",
    "Added regression coverage for ambiguous New York locality, numeric borough codes, readable record layout, and correctly spelled HPD certification-postponement statuses."
  ],
  "files": {
    "file_count": 26,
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
      "src/lib/geocoding/photon.mjs",
      "src/lib/jurisdictions/nyc/address-normalize.d.mts",
      "src/lib/jurisdictions/nyc/address-normalize.mjs",
      "src/lib/jurisdictions/nyc/hpd.mjs",
      "src/lib/release.ts",
      "tests/address-suggestions.test.mjs",
      "tests/design-contract.test.mjs",
      "tests/nyc-hpd.test.mjs"
    ],
    "new": [
      "src/lib/jurisdictions/nyc/plain-language.d.mts",
      "src/lib/jurisdictions/nyc/plain-language.mjs",
      "tests/plain-language.test.mjs"
    ],
    "deleted": []
  },
  "checks": {
    "node_tests": "52/52 passed",
    "python_zip_importer_tests": "6/6 passed",
    "typescript_tsx_syntax": "all TypeScript/TSX source files transpiled; zero syntax diagnostics",
    "css_parser": "PostCSS parse passed",
    "json_validation": "package.json, source catalog, and delivery manifest parsed successfully",
    "git_diff_check": "passed in clean repository import simulation",
    "archive_integrity": "valid ZIP CRC and repository-relative path manifest matched",
    "import_simulation": "scripts/import_zip.py extracted the exact delivery into a clean baseline copy, removed the uploaded archive, and passed git diff --cached --check",
    "nextjs_typecheck_and_build": "not verified; full Next.js/React dependencies were not installed in this sandbox",
    "live_government_api_queries": "not verified in a production browser during this task",
    "production_visual_qa": "not verified in a deployed browser during this task",
    "vercel_deployment": "pending GitHub import and automatic Vercel deployment",
    "workflow_changes": "none; installed GitHub Actions workflow excluded"
  },
  "outstanding_verification": [
    "Upload the delta ZIP to uploads/ and confirm GitHub Actions imports it into main.",
    "Confirm Vercel builds and deploys the imported commit to https://own-r.vercel.app.",
    "Verify representative Bronx addresses display Bronx, NY in live suggestions and HPD search results.",
    "Verify Manhattan, Brooklyn, Queens, and Staten Island labels remain correct across all HPD search paths.",
    "Verify production HPD and DOB responses and the simplified explanations against representative records.",
    "Continue implementing Yonkers and New Jersey building-condition record connectors; address autocomplete does not mean condition-history coverage."
  ],
  "delivery_archive": {
    "filename": "Ownr-Borough-Plain-Language-0.7.4-2026-12-10.zip",
    "entry_count": 26,
    "contains_workflow_files": false,
    "contains_upload_archives": false,
    "contains_generated_build_or_cache_files": false,
    "paths": "repository-relative; no wrapping folder",
    "crc_validation": "pending final package construction and importer simulation"
  }
}
