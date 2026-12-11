# Global Subaddress Normalization

## Purpose

Ownr's public-record lookups are generally building- or parcel-level. Visitors often paste a full residential address from browser or phone autofill, including an apartment, suite, room, or floor. Those details should not make the parent building fail address geocoding or parcel matching.

## Shared implementation

`src/lib/geocoding/subaddress-normalize.mjs` exports:

- `stripSubaddressDetails(value)` — returns the parent-building address.
- `hasSubaddressDetails(value)` — reports whether an explicit subaddress segment was removed.
- `normalizeBuildingAddress(value)` — returns both the original and normalized forms plus a boolean removal flag.

The rules recognize explicit `Apartment`/`Apt`, `Unit`, `Suite`/`Ste`, `Room`/`Rm`, `Floor`/`Fl`, `Level`/`Lvl`, ordinal floors (for example `2nd Floor`), named floors (for example `Ground Floor`), and hash units (for example `#3B`). Only the marker and associated value are removed. Text after the subaddress—municipality, borough, state, and ZIP—is retained.

## Applied at each boundary

1. `src/components/search-form.tsx` normalizes before region inference, autocomplete requests, and submitted search URLs. When a subaddress is detected, a visible message explains that the lookup targets the parent building. The visitor's typed value remains intact until they select a suggestion; the suggestion label is the parent building address.
2. `src/app/api/address-suggestions/route.ts` normalizes every provider request, regardless of selected jurisdiction.
3. `src/lib/search/service.ts` normalizes again before NYC HPD/DOB and Yonkers parcel requests, protecting direct URL searches that bypass the form.
4. `src/lib/jurisdictions/new-jersey/records.mjs` normalizes before NJ address parsing, protecting the dedicated NJ route.

New Jersey helper exports in `new-jersey-address.mjs` remain as compatibility wrappers around the shared implementation; there is only one set of stripping rules.

## Data integrity

- Preserve original apartment/unit fields on individual agency records. The normalizer applies to visitor search input, not source records.
- Do not assign a parcel- or tax-lot-level permit to a specific apartment or floor.
- Do not infer a unit from an unmarked numeric token.
- Do not remove locality/state/ZIP text after the marker.
- A normalized geocoder suggestion does not prove a property exists in every records source.
- An address with an apartment/floor is resolved to the parent building; this does not establish that unit-specific complaints or violations are absent.

## Test coverage

`tests/subaddress-normalize.test.mjs` checks NYC, Yonkers, and NJ autofill formats, comma/no-comma input, apartment/suite/room/floor/hash markers, locality preservation, and non-matching street text. `tests/new-jersey-records.test.mjs` separately confirms the NJ parcel parser accepts unit/floor variants at the building level.
