# FORMA — Obsidian Atelier

## Art direction
Obsidian Atelier is the experimental visual system for FORMA: a private life operating system and second brain. It should feel calm, assured, intelligent and premium rather than decorative or gamified.

## Design principles
- **Quiet authority:** graphite surfaces, restrained champagne accents, clear hierarchy.
- **Useful depth:** layered panels, subtle lighting, thin borders and purposeful shadows.
- **Editorial clarity:** Manrope for interface density, Playfair Display for expressive section headings, DM Mono for metadata.
- **Life-area identity:** jade for growth, cool blue for student, copper for workroom, jade for finance, amethyst for reflection, without fragmenting the shared system.
- **Information before decoration:** visualisations and metadata must explain real user data; no fabricated sample metrics.
- **Mobile-first discipline:** compact navigation, safe-area support, readable cards and no horizontal page overflow.

## Core palette
- Night graphite: #101411
- Elevated graphite: #171D19
- Raised panel: #1D251F
- Champagne: #C5A477
- Jade: #829B83
- Amethyst: #A596C7
- Muted text: #9BA69B
- Structural line: #2B352E

## Scope
This branch changes presentation CSS only. It does not alter React state, local-storage keys, data models, Supabase behaviour, authentication, routes, or business logic.

## QA checklist
- Desktop: sidebar, topbar, Home, Planner, Growth, Student, Second Brain, Workroom, Finance, Insights & Review.
- Mobile: sticky navigation, capture action, all forms, planner grid, note cards, charts, no clipped content.
- Accessibility: keyboard focus, reduced motion, readable contrast, visible control states.
- Regression: existing task completion, note editing, course/assignment creation, finance records, local/cloud sync.
