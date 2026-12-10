---
version: 1.2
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
2. Address suggestions cover New York City, Yonkers, and New Jersey. Address matching is not the same as housing-condition record coverage.
3. The area selector filters suggestions to the selected jurisdiction. Automatic mode infers the area from a complete address where possible.
4. NYC HPD and DOB are the only connected live building-condition sources. Yonkers and New Jersey address suggestions may resolve a location, but their condition records must be clearly marked as not connected until verified integrations exist.
5. Debounce address suggestions, cancel stale requests, support keyboard selection, show loading state immediately during debounce and fetch, and preserve manual address entry when geocoding is unavailable.
6. Prevent duplicate search submission with a synchronous submission lock, disabled submit button, and visible loading indicator.
7. Keep the user-entered address editable on the results page.
8. Do not repeat instructions already clear from the input placeholder. Show help only when it changes the user's next action.

## Results and source trust

- Keep complaints, violations, civil penalties, safety violations, and summonses as distinct record types.
- A complaint is a report, not proof of a violation.
- An open agency status does not prove that a physical condition remains today.
- Never turn missing, capped, stale, or unavailable records into zero or a “safe” result.
- Keep agency, dates, source status, update limits, and original source links close to the records.
- Do not generate a property pass/fail grade or an opaque safety score.

## Content restraint

- Do not repeat that Ownr is free across the interface. Do not add account, subscription, or paid-report marketing copy.
- Remove sections that do not help a visitor find an address, interpret records, or inspect a source.
- Never invent coverage, testimonials, metrics, source freshness, or government endorsement.
- Do not describe address autocomplete as live building-condition coverage.

## Quality gate

Test the homepage, area selector, address typeahead, loading/duplicate-submit behavior, manual-entry fallback, results page, source links, no-result and unavailable states, and narrow mobile layouts. Verify keyboard navigation, focus visibility, accessible labels, `aria` state, and reduced motion. Do not claim deployed visual QA unless the deployed page was inspected at desktop and mobile widths.
