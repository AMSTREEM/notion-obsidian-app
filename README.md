# FORMA

FORMA is a connected personal operating system built around six systems:

- **Core OS** — the command centre and cross-system overview.
- **Life OS** — tasks, calendar, habits, goals, projects and money.
- **Student OS** — courses, assignments, timetable, exams, grades, attendance, lecture notes and study log.
- **Creator / Work OS** — clients, projects, deliverables and content pipeline.
- **Second Brain** — captured thoughts, pages, collections, saved sources and reading queue.
- **Intelligence** — operational signals and summaries derived from the records across the system.

## Knightfall foundation (new workstream)\n\nThe `src/knightfall` domain layer defines the seven Wheel of Life sectors, goals, projects, tasks, habit matrix and logs, Second Brain resources, daily journal, accounts, and transactions. It includes clearly-labelled demo records, local workspace persistence/export, overdue and habit calculations, and account balance derivation. `src/styles/knightfall-foundation-v2.css` provides the pitch-black / obsidian / Sith crimson / hologram cyan token layer with square geometry and monospace telemetry. This foundation is isolated from the existing FORMA workspace so the next build step can connect it without risking existing user data.\n\n## Current implementation

The application is a React 19 + TypeScript + Vite single-page app. It includes:

- Responsive navigation and five appearance presets.
- Local-first workspace state with Supabase authentication and cloud workspace sync.
- Workspace backup export/import.
- Cross-device conflict detection and three-way merge support.
- Connected task, project, goal, habit, calendar, academic, work and knowledge records.
- Search, quick capture, page editing, structured collections and relationship graph.
- Production build checks using Vitest, TypeScript and Vite.

User records are not populated with sample tasks or habits on a fresh workspace. Metrics are derived from recorded activity; missing records are not treated as completed or missed.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm.

```bash
npm install
npm run dev
```

## Verify and build

```bash
npm test
npm run typecheck
npm run build
npm run test:e2e
npm run storybook
npm run build-storybook
npm run preview
```

## Deployment

The production application is hosted on Render. The service builds with `npm install && npm run build` and publishes the Vite `dist` output.

## Data and security notes

- Supabase browser configuration uses the public project URL and publishable/anon key.
- Never commit service-role keys or other private credentials.
- Workspace state is stored in the authenticated user's private cloud workspace and cached locally for continuity.
- Keep workspace backups somewhere safe before importing a replacement snapshot.

## Interface engineering and quality tooling

The isolated `forma-motion-layer` workstream includes the libraries needed for richer, accessible interfaces:

- **Motion** for intentional transitions and micro-interactions.
- **Radix UI** and **Floating UI** for accessible, composable overlays and controls.
- **dnd-kit** for keyboard-friendly drag-and-drop workflows.
- **cmdk** for command/search interfaces; **Sonner** for action feedback.
- **Embla** for carousels and **Recharts** for analytical visualisations.
- **Lucide** remains the icon system.

Tailwind CSS and the shadcn CLI are available for new component work, but the existing FORMA stylesheet remains the visual foundation. Do not globally replace or migrate the current CSS just to adopt a utility framework. Add primitives selectively and preserve the established design language.

### Quality checks

- `npm test` runs unit tests in `src/`.
- `npm run test:e2e` runs Playwright smoke and axe accessibility checks in desktop Chromium and a mobile viewport.
- `npm run storybook` opens the component workbench.
- `npm run build-storybook` verifies the workbench can be built for review.
- GitHub Actions runs type checks, unit tests, browser checks, the production build and the Storybook build on the isolated branch.

Penpot is a separate design application, not a runtime dependency. UI UX Pro Max is a design workflow/skill reference, not an npm package. Neither belongs in the production bundle.
