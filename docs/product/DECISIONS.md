# Ownr Product and Architecture Decisions

## 2026-12-10

### Product name and repository
- Product name: **Ownr**.
- Public repository: `n0nam3-bot/Ownr`.
- Clone URL: `https://github.com/n0nam3-bot/Ownr.git`.

### Geographic scope
- Launch geography is NYC (all five boroughs), Yonkers, and New Jersey statewide where lawful/source coverage permits.
- NYC, Yonkers, and NJ have separate source adapters because source formats, ownership fields, laws, and update schedules differ.

### Initial implementation
- Next.js App Router, TypeScript, React, Tailwind CSS, Neon PostgreSQL, Vercel.
- MapLibre is planned for map display after reliable geographic coordinates/geometry are ingested.

### Search truthfulness
- Public-record search remains disabled until data connectors are implemented and tested.
- Do not use fictional sample properties in production-facing search results.

### Ownership evidence
- Record roles and evidence classes explicitly.
- Shared agent/contact/address is not proof of common ownership.
- Complaints and confirmed violations remain distinct.
- Deed grantee/party is not automatically current property owner.

### Source restrictions
- Respect Daniel's Law redactions in New Jersey statewide parcel data.
- Respect NYC DOF ACRIS restrictions on high-volume automated access.
