# Entity Resolution and Ownership Evidence

## Required output

Every suggested connection must expose:
- The two canonical records involved.
- Relationship type and role.
- Evidence class.
- Source agency, source-record key, and original record URL.
- Source record date and observation date.
- Plain-language explanation of why the relationship appears.
- Whether the source establishes a recorded fact or only a research lead.

## Evidence classes

- `record_identifies_party`: source explicitly identifies a party in a registration, assessment, or other record; the role must still be shown accurately.
- `recorded_transaction_party`: party appears as a grantor, grantee, mortgagor, mortgagee, or other recorded role in a dated transaction.
- `explicit_filing_relationship`: an official corporate filing expressly states a relationship.
- `contact_or_agent_only`: contact, registered agent, mailing, or service-of-process connection only.
- `association_only` / `possible_association`: candidate match requiring further evidence.

## Matching rules

1. Exact official identifiers take priority over name similarity.
2. Normalize names and addresses for candidate generation, but preserve originals.
3. Use jurisdiction-specific parcel systems and identifiers; never merge parcels solely because addresses look alike.
4. Do not merge entities automatically on shared address, phone, registered agent, attorney, or service-of-process provider.
5. Do not represent a business contact as a beneficial owner without direct supporting records.
6. Keep common management separate from common ownership.
7. Apply deterministic matching first. Any probabilistic resolution must be explainable, thresholded, reproducible, and reviewable.
8. A human review queue is required before promoting uncertain matches into ownership claims.
9. Every relationship edge is independently supported; network proximity does not strengthen unsupported edges.
10. Retain source-specific historical periods so dissolved, renamed, or transferred entities do not appear current by default.

## Prohibited presentation

Do not label a group of buildings as one owner's portfolio based only on a shared registered agent or mailing address. Present the link as a lead and state the evidence gap.
