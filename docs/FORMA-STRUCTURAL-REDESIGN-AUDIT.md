# FORMA — Structural Redesign Audit

Status: baseline audit completed; implementation not yet signed off.
Working branch: `forma-structural-redesign`
Baseline: `forma-motion-layer` at `c8d5d61b1884d7d9ce4b83f3f52c448ac706ec9e`
Deployment boundary: staging preview only. Do not modify `main`, production Render, Supabase schema/data, auth configuration, or credentials.

## Why the current experience feels unarranged

The current codebase contains useful functionality and a substantial reference inventory, but the presentation system has accumulated competing layers rather than one authoritative layout contract.

1. **Competing visual systems.** `src/styles.css` still defines the original v3 shell and broad component defaults. `reference-led-system.css` introduces a softer 8–14px card language. `forma-identity.css`, imported after it, overrides many of those rules with 2–3px geometry, different typography and a different spacing rhythm. Both remain active, so the final appearance depends on selector specificity and import order instead of a single coherent system.
2. **Shell and content are not governed by one hierarchy.** The shell has a persistent sidebar, a second top action bar, a page header with another capture action, and page-specific banners/toolbars. This can create repeated actions and too many competing entry points.
3. **Navigation hides complexity instead of modelling it.** Primary destinations and a large secondary list are split behind “More”; users must infer where specialist tools live. Navigation needs a clear small set of everyday destinations, with specialist registers grouped by their parent workspace.
4. **The application composition is concentrated in one component.** `src/app/App.tsx` owns navigation, dozens of state collections, page composition, capture flows, and many event handlers. It is 331 very long lines / roughly 122 KB. That makes page-level layout rules hard to reason about and increases the risk of inconsistent patterns.
5. **Page signatures are not sufficiently protected.** The app has page-specific components, but global selectors target broad shared classes across unrelated workspaces. A spacing or surface change can unintentionally make Student, Finance, Brain and Planner feel like variations of the same template.
6. **Visual quality is not proven by unit/build success.** The existing audit already identifies missing desktop/tablet/mobile screenshot comparison, theme-combination review, reference-level density checks and end-to-end accessibility coverage. These remain release gates.

## Redesign principles

- Start with information architecture and page composition, not colour or decorative effects.
- Give every piece of information one obvious home. Remove duplicate actions and repeated summaries.
- Make the first screen answer: what matters now, what needs attention, and where to continue.
- Keep one global capture/search/command model. Contextual actions belong inside the workspace that owns the record.
- Keep primary navigation short and stable. Specialist tools live inside their parent workspace, not as a long flat list.
- Give each workspace a distinct layout based on its work: editorial command desk (Home), time grid and agenda (Planner), knowledge workbench (Second Brain), ledger and account structure (Finance), semester/assessment desk (Student), project control room (Workroom), and reflective report (Insights).
- Use one authoritative token layer and one predictable component grammar. Themes alter material and colour, not spacing, geometry or hierarchy.
- Keep records, local storage keys, cloud snapshot shape, account isolation and existing business logic intact. Do not seed fake data or invent progress.
- Responsive behaviour is designed deliberately: desktop information density, tablet reflow, mobile task-first navigation and capture. No accidental horizontal overflow or stacked desktop controls.
- No page is complete until it passes visual comparison at desktop/tablet/mobile, interaction checks, keyboard/accessibility checks, typecheck, tests and production build.

## Execution sequence

### 1. Structural foundation
- Map all current navigation destinations to parent workspaces and eliminate ambiguous/duplicated entry points.
- Define the global shell contract: sidebar, workspace header, command/search, capture, account/sync status and responsive mobile navigation.
- Consolidate CSS ownership so one stylesheet controls shell geometry, typography, spacing, surface and responsive breakpoints.
- Establish layout primitives for page header, toolbar, primary/secondary columns, data table, empty state, filters and detail rail.

### 2. Rebuild the workspaces
1. Home — one daily command desk with priorities, schedule, capture inbox and current momentum; only actual records.
2. Planner — calendar/time grid plus task execution rail; avoid repeating task forms in multiple places.
3. Second Brain — capture → clarify → connect → create, with PARA views and a focused reading/editor surface.
4. Student — semester context, upcoming assessments and course work in a dedicated academic hierarchy.
5. Workroom — projects, milestones, linked tasks and next actions.
6. Finance — accounts and ledger first; budgets, subscriptions and reports as connected views.
7. Growth / Life & Work — life areas, habits, goals, journal, routines and specialist registers without duplicating Home.
8. Focus / Insights / Travel — focused utilities and evidence-led review, with contextual navigation.

### 3. Verification and release
- Compare all 93 reference images by feature, hierarchy, density and interaction (not by blindly copying one screenshot).
- Test all theme presets without changing component geometry.
- Run desktop, tablet and mobile browser screenshots; check keyboard navigation, focus, contrast and reduced motion.
- Run typecheck, unit tests, browser tests, production build and staging smoke tests.
- Keep the staging service suspended until a reviewed build is ready. Resume only for explicit staging verification; never deploy production.

## Baseline facts

- The branch baseline is the latest known preview commit, not `main`.
- Existing reference audit maps 93 supplied images to the product workspaces.
- Existing test/build history is useful but does not replace visual verification of the new implementation.
- This audit records a redesign direction; it does not claim any implementation phase is complete.
