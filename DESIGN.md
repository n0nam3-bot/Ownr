---
version: 1.3
name: Ownr
product: renter-focused public building-record lookup
visual_direction: Direct public-record search
---

# Ownr design rules

## Product intent

Ownr is a practical building-record lookup for renters. The interface should feel like a focused public-service tool, not a SaaS landing page, marketing site, or generic AI dashboard.

The primary task is address search. The primary result content is building complaints and violations, including dates, source status, agency and links. Ownership research remains outside the primary visitor flow.

## Visual rules

- Use a white or very light neutral canvas, dark readable text, restrained archival blue, and muted status colors.
- Use one sans-serif system stack throughout. Avoid oversized serif display typography and exaggerated letter spacing.
- Keep headings compact and functional. No split headlines, decorative eyebrow copy, slogans, or large marketing hero treatment.
- Use plain form controls, thin separators, and simple record rows. Avoid nested cards, pill cards, decorative grids, glows, gradients, and shadows on every surface.
- Icons are only for functional meaning: search, location, external source, warning, or loading.
- Do not animate decorative content. A small loading spinner is functional and must respect reduced-motion preferences.
- Use consistent spacing and at least 44px touch targets on mobile.

## Homepage and search

1. The homepage has one task: search a building address. Do not add promotional sections, feature grids, testimonials, repeated pricing/access claims, or unrelated explanatory copy.
2. Address suggestions cover New York City, Yonkers, and New Jersey. Yonkers address search also verifies parcel attributes against Westchester County GIS. Address matching is not the same as housing-condition record coverage.
3. The area selector filters suggestions to the selected jurisdiction. Automatic mode infers the area from a complete address where possible.
4. NYC HPD and DOB are the connected live building-condition sources. Yonkers has an on-demand Westchester County parcel lookup and links to CitySquared/Housing & Buildings; City complaints/violations remain portal-linked only until a documented address-level feed or supported export is verified. New Jersey address suggestions may resolve a location, but condition records are not connected.
5. Debounce address suggestions, cancel stale requests, support keyboard selection, show loading state immediately during debounce and fetch, and preserve manual address entry when geocoding is unavailable.
6. Prevent duplicate search submission with a synchronous submission lock, disabled submit button, and visible loading indicator.
7. Keep the user-entered address editable on the results page.
8. Do not repeat instructions already clear from the input placeholder. Show help only when it changes the user's next action.

## Results and source trust

- Keep complaints, violations, civil penalties, safety violations, and summonses as distinct record types.
- A complaint is a report, not proof of a violation.
- An open agency status does not prove that a physical condition remains today.
- Never turn missing, capped, stale, or unavailable records into zero or a “safe” result.
- Keep agency, standardized dates, source status, update limits, and original source links close to the records. Put long methodology and source caveats in a collapsed `About these records and sources` section.
- Do not generate a property pass/fail grade or an opaque safety score.

## Content restraint

- Do not repeat that Ownr is free across the interface. Do not add account, subscription, or paid-report marketing copy.
- Remove sections that do not help a visitor find an address, interpret records, or inspect a source.
- Never invent coverage, testimonials, metrics, source freshness, or government endorsement.
- Do not describe address autocomplete as live building-condition coverage.

## Quality gate

Test the homepage, area selector, address typeahead, loading/duplicate-submit behavior, manual-entry fallback, results page, source links, no-result and unavailable states, and narrow mobile layouts. Verify keyboard navigation, focus visibility, accessible labels, `aria` state, and reduced motion. Do not claim deployed visual QA unless the deployed page was inspected at desktop and mobile widths.


## Plain-language public records

- Write for a renter who has never read a city violation record. Use everyday words, short sentences, and explain what a status actually says.
- Every HPD violation, including rows hidden under “view more”, must use the same plain-language summary and class explanation. Never revert expanded rows to raw all-caps agency text.
- Every complaint must be labeled as a report. Never imply that a complaint proves a violation or that a closed record proves a repair. Explain mixed statuses without flattening them into one status.
- Show the useful source description and all available record fields directly in the result row. Do not make visitors expand a disclosure to understand what the agency record says. Plain-language explanations must not replace or alter the source wording.
- Explain HPD Class A/B/C/I and open/closed terms in a small glossary. Do not invent a fixed Class C correction deadline; it depends on the condition.
- Translate common DOB record types where the meaning is known. For unknown codes, say the code is agency-specific and expose the original value rather than guessing.
- Keep technical dataset IDs, raw API errors, and developer terminology out of the main results view. Put diagnostics behind a collapsed technical-details disclosure.
- Bronx building addresses must display “Bronx, NY”, never “New York, NY” just because the postal locality is generic. Prefer HPD `boroid` (1–5) for HPD building results, then explicit district/borough/county information; use a valid NYC ZIP only as a fallback. Do not classify Nassau County 110xx ZIPs wholesale as Queens.
- Do not label a building safe or unsafe based on record counts. Explain that records are historical and are not a current inspection.


## Plain-language record hierarchy

- Each record starts with one short, readable explanation. Show the available agency description, status, record date, and relevant dates/details inline. Avoid repeating generic agency boilerplate on every row.
- Use documented HPD class deadlines and current-status definitions only. Class C timing depends on the condition; Class I is an order/information notice, not a normal hazard level.
- Never explain `RentImpairing` as proof of a live condition or permission to withhold rent.


## Record readability

- Each complaint or violation row starts with one direct plain-English explanation, without repeated subheadings.
- Display every visitor-facing date as `MM/DD/YYYY`, regardless of whether the source provides `MMM D, YYYY`, `YYYYMMDD`, ISO, or hyphenated/slashed values. Use the same parsed date for display and newest-first ordering.
- Group all DOB complaints in one card. Group BIS civil penalties, DOB NOW safety violations, and OATH/ECB summonses in a second card. Sort each card newest to oldest.
- Show source descriptions and returned record details inline; do not hide original agency descriptions behind a `See original agency record` control.
- Condense repeated explanatory boilerplate at the card level. Keep each distinct record, identifier, agency status, and actual source description; do not collapse separate source events into one record.
- Do not show technical HPD building IDs in the property headline; place them only in secondary building details.
- Never infer Manhattan from generic `New York` locality text. Use HPD `boroid`, explicit borough/county, or validated ZIP evidence. Otherwise show “Borough not confirmed.”
