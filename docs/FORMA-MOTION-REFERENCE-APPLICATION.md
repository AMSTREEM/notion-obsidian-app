# FORMA motion and visual-reference application

This is an implementation reference for the 93-image rebuild, not a substitute for feature acceptance.

## Inspiration sources and how FORMA uses them

- **[MotionSites](https://motionsites.ai/)** — study complete page composition and app UI prompts as a system: layout grid, typography, surface treatment, interaction details, timing, and responsive behavior. FORMA should borrow the discipline of a coherent composition, not copy a landing-page hero into every workspace.
- **[Kinetics by Colorion](https://kinetics.colorion.co/)** — use spring-driven feedback for controls, panels, selection, and drag targets. Motion should respond to interruption and state changes rather than replaying long fixed animations. Prefer the existing Motion library and CSS tokens; do not add a second animation runtime for individual snippets.
- **[Land-book](https://land-book.com/)** — compare whole-page hierarchy, density, typography, section sequencing, and responsive page composition. Use complete product pages as references, not isolated decorative cards.
- **[60fps.design](https://60fps.design/)** — inspect real interaction recordings frame by frame for micro-interaction timing, gesture feedback, transitions, and state changes. Every gesture needs an accessible click/tap or keyboard alternative.

## FORMA motion principles

1. **State-led, not decorative.** Motion explains navigation, selection, saving, drag/drop, completion, expansion, and contextual feedback.
2. **Spring-like but controlled.** Use one shared easing family and short travel distances; avoid elastic bounce on data-heavy work surfaces.
3. **Hierarchy before spectacle.** Home and workspace transitions can have a clear entrance; dense tables and long reading surfaces stay calm.
4. **Responsive by design.** Hover-only lift effects are restricted to fine pointers. Touch uses direct feedback and explicit controls.
5. **Reduced motion is a first-class mode.** Disable nonessential movement while preserving state and focus visibility.
6. **One motion system.** Existing Motion, CSS transitions, Radix primitives and interaction utilities remain the implementation base. Do not duplicate them with another runtime.

## Applied in this branch

- `src/styles/motion.css`: replaced the final override layer that had been suppressing the earlier motion system (no card lift, no hero art, no shimmer, and a short uniform page entrance). The refinement restores contextual motion, surface depth, hero artwork, and responsive pointer-specific hover behavior while keeping reduced-motion overrides.
- `src/lib/interaction-layer.ts` and `src/lib/scroll-reveal.ts` remain the existing interaction/reveal layers; no duplicate runtime was introduced.
- `src/app/FocusRoom.tsx` now persists active timer state and deadline. `CloudApp.tsx` includes that state in the existing workspace snapshot contract.

## Acceptance still required

- Compare all 93 supplied references against the live preview, including complete workspace compositions and mobile layouts.
- Verify each motion pattern with pointer, touch, keyboard, and reduced-motion settings.
- Capture current branch screenshots for all themes and all workspace families.
- Run the current branch's full typecheck, unit, browser/accessibility, build, and visual suites before marking the new work verified.
