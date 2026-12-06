# FORMA Visual Identity
Version: 1.0
Status: Phase 02 — foundation implemented

## Direction
**Architectural Knowledge Instrument** — an editorial, information-first personal workspace. It should feel like a carefully engineered instrument for thinking and living, not a generic SaaS admin dashboard.

## Visual principles
- Hierarchy before decoration.
- Geometry before gradients: hairline rules, precise alignment, mostly square corners and no ornamental glass effects.
- Distinct page compositions: each workspace is designed around its actual information and actions.
- Dense when useful, never cramped; generous spacing around major decisions and compact spacing for structured records.
- Typography carries the hierarchy: strong contemporary sans for interface and display, serif only as a restrained editorial accent, monospaced labels for metadata and status.
- Numbers use tabular alignment where comparison matters.
- Motion communicates state and continuity, not spectacle.
- Respect the selected appearance preset. The design language should remain coherent across themes rather than forcing one colour scheme.

## Typography
- UI / headings: Manrope (fallback to DM Sans / system sans).
- Editorial accent: Newsreader (fallback to Playfair Display / Georgia).
- Metadata / identifiers: IBM Plex Mono (fallback to DM Mono / system monospace).

## Geometry
- Main structural corners: 3px.
- Small control corners: 2–5px.
- Borders: one-pixel theme-aware rules.
- Shadows: none by default; use only where a floating layer must be distinguished from its background.
- Primary layout width: up to 1660px with responsive gutters.

## Page-specific visual signatures
| Workspace | Composition |
|---|---|
| Home | Editorial briefing, one lead item, secondary context rail |
| Student | Academic command desk, semester context and assessment runway |
| Second Brain | Knowledge workbench with navigation rail and reading/editor area |
| Life / Planner | Planning rails, timeline and task execution |
| Finance | Ledger-first structure, aligned numbers and account context |
| Progress | Report-like review hierarchy, periods and evidence |

## Colour
The active theme remains user-controlled. The stylesheet consumes the existing theme tokens for background, surface, ink, muted text, borders and accent. It does not hard-code a single appearance over the user's selection.

## Avoid
- Repeating the same hero + statistics + card grid on every page.
- Rounded cards for every section.
- Glassmorphism, metallic gradients, glossy surfaces or decorative glow.
- Oversized empty dashboards that hide the actual work.
- Tiny low-contrast metadata.
- Invented progress values or non-functional visual controls.

## Implementation note
This phase adds the shared identity layer and page-specific visual signatures without changing the data model or record ownership. The next phase will rebuild the global navigation, Home and universal command/capture experience against this design system.
