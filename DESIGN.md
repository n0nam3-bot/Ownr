---
version: 1.0
name: Ownr
product: Free renter-focused public building-record research
visual_direction: Municipal record desk
---

# Ownr design system

## Product character

Ownr should feel like a dependable public-record research service: calm, precise, editorial, civic, and transparent. It is a research tool for people deciding whether to rent a building, not a lead-generation page or a general SaaS dashboard.

The interface prioritizes the address, the public record, agency provenance, dates, status, and limitations. Complaints and violations are the main event. Ownership networks and portfolios remain out of the primary visitor journey until a later product phase.

## Visual language

- **Primary background:** soft neutral grey-green `#f3f5f4`.
- **Primary surface:** white `#ffffff`.
- **Primary ink:** blue-black `#182b33`.
- **Muted ink:** `#52646b`.
- **Primary accent:** archival blue `#19586b` with deep blue `#123f50` for primary actions.
- **Status colors:** restrained red for hazardous/open warnings, ochre for caution, and muted green for successful retrieval only.
- **Typography:** editorial Georgia for large display headings; system sans-serif for navigation, forms, records, metadata, and body copy.
- **Geometry:** mostly square edges and simple rules. Controls may use a 3px corner. Avoid pill-shaped cards and overly rounded panels.
- **Spacing:** consistent 4/8px rhythm; generous section spacing; dense data rows remain readable and scannable.
- **Icons:** use only where they add meaning, such as external links or an agency marker. Do not decorate every heading or card.

## Layout principles

1. Put address search at the top of the visitor journey.
2. State the currently connected jurisdiction truthfully. NYC is the active live search; Yonkers and New Jersey must not appear as working search options until connectors are implemented and verified.
3. Present violations, complaints, and agency enforcement as distinct record types.
4. Lead results with building identity and relevant housing-condition counts, followed by date-ordered records and source-status detail.
5. Keep source links adjacent to the records they support.
6. Make the search field easy to find and edit from the results page.
7. Use plain ledgers, dividers, and editorial hierarchy instead of repeated feature-card grids.
8. Keep mobile controls at least 44px high and preserve visible focus states.

## Content and trust rules

- A complaint is a report, not proof that a condition exists.
- An open violation is active in the agency's records; it does not prove the physical condition remains today.
- Never turn missing or unavailable records into zero or a “safe” result.
- Do not create a property pass/fail grade or an opaque safety score.
- Do not invent data, coverage, testimonials, metrics, or government endorsements.
- Explain update schedules, query caps, missing identifiers, unavailable sources, and agency-specific status meanings.
- Keep core searching free. Do not add an account wall or paid report path.

## Do not reintroduce

- Forest-green and acid-lime product themes.
- Purple/blue gradients, glowing orbs, decorative grids, or glassmorphism.
- Numbered 01/02/03 feature cards or repeated 3/4-column feature tiles.
- Rounded cards nested inside other rounded cards.
- A shadow on every panel.
- Tiny all-caps eyebrow labels or tracking-heavy metadata.
- Decorative icon badges on every section.
- Scroll hijacking, autoplay animation, WebGL, or motion that competes with research.
- Fake “live” status for a source that is only catalogued or planned.

## Quality gate

For any material UI update, review the home page, search form, results view, sources page, and mobile layouts. Preserve every route, data call, query parameter, record field, source link, filter, and interactive control unless its behavior is intentionally changed and documented. Check keyboard focus, labels, error state, loading/unavailable state, narrow-screen wrapping, and reduced-motion behavior. Do not call a visual redesign complete until the deployed page has been checked at desktop and mobile widths.
