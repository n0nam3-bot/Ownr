# Ownr

Ownr is a building-record lookup for renters considering a property in New York City, Yonkers, or New Jersey.

**Repository:** https://github.com/n0nam3-bot/Ownr
**Clone URL:** https://github.com/n0nam3-bot/Ownr.git
**Production domain:** https://own-r.vercel.app

## Current capabilities

- Search-as-you-type building-address suggestions for NYC, Yonkers, and New Jersey using OpenStreetMap address data through Photon. The result identifies the address area. NYC has live HPD/DOB condition records; Yonkers has parcel verification and City-record links; New Jersey has address matching only.
- Manual address entry remains available if address suggestions are unavailable.
- Live read-only NYC HPD housing complaints and violations.
- Supplemental live read-only NYC DOB complaints, civil penalties, safety violations, and OATH/ECB summonses.
- Results explain complaints, violations, severity classes, and agency statuses in plain language. DOB complaints appear in one card; civil penalties, safety violations, and OATH/ECB summonses appear in a second card. Available source descriptions and record details are visible inline, without an extra click.
- Bronx addresses are labeled by borough rather than the generic postal city “New York”; HPD numeric borough IDs and explicit borough data take priority, with valid NYC ZIP codes as a fallback.
- Dates use one `MM/DD/YYYY` format across HPD and DOB, and both DOB cards are sorted newest first. Technical source IDs, retrieval errors, and longer methodology notes are kept in collapsed source-details sections.
- Yonkers: read-only Westchester County parcel/address lookup, including parcel number and verified assessment class labels, plus links to CitySquared, the Building Violations Registry, the property assessment viewer, and new-complaint intake. Full address-level Yonkers complaint/violation history is not yet available inside Ownr. New Jersey: address matching only; condition-record connectors are not yet connected.

Address suggestions are best-effort geocoding, not verification that a building or a housing-condition record exists. The public Photon demo service has no availability guarantee and is intended for occasional use; a higher-traffic production service should use a dedicated geocoder or self-host Photon. OpenStreetMap attribution is displayed beside the search field.

## Stack

- Next.js App Router, TypeScript, React, and Tailwind CSS.
- Vercel for full-stack hosting and API routes.
- NYC Open Data Socrata APIs for current HPD/DOB read-only searches.
- OpenStreetMap address data through Photon for address suggestions.
- Neon is reserved for later durable storage and is not required by the current read-only search flow.

## Local development

Requirements: Node.js 22.14+ or 24+, npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Access and data integrity

Core visitor searches and public-record results remain free, with no account requirement, subscription, paid report, or paywall. Do not repeat pricing/access claims in the user interface.

- A complaint is a report, not a verified violation.
- Plain-language descriptions are explanations, not replacements for official agency wording. Unknown codes must not be assigned invented meanings.
- An open violation status does not prove the condition remains today.
- Missing or unavailable records are not evidence of zero history or a safe building.
- Keep agency names, record dates, status, source links, query caps, and coverage limitations visible.
- Ownership, LLC, deed, and portfolio features are deferred.

## Hosting and ZIP updates

Host Ownr on Vercel, not GitHub Pages. GitHub Actions `import-zip.yml` only validates, extracts, and commits source ZIPs to `main`; Vercel Git integration deploys successful `main` commits. Upload ordinary delta ZIPs to `uploads/`. Do not include workflow files in ordinary updates.

Read `HANDOFF.md`, `DESIGN.md`, `PROJECT_BIBLE.md`, and `docs/operations/LAST_DELIVERY.json` before continuing development.
