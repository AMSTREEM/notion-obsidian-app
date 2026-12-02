# FORMA

FORMA is a connected personal operating system built around six systems:

- **Core OS** — the command centre and cross-system overview.
- **Life OS** — tasks, calendar, habits, goals, projects and money.
- **Student OS** — courses, assignments, timetable, exams, grades, attendance, lecture notes and study log.
- **Creator / Work OS** — clients, projects, deliverables and content pipeline.
- **Second Brain** — captured thoughts, pages, collections, saved sources and reading queue.
- **Intelligence** — operational signals and summaries derived from the records across the system.

## Current implementation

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
npm run preview
```

## Deployment

The production application is hosted on Render. The service builds with `npm install && npm run build` and publishes the Vite `dist` output.

## Data and security notes

- Supabase browser configuration uses the public project URL and publishable/anon key.
- Never commit service-role keys or other private credentials.
- Workspace state is stored in the authenticated user's private cloud workspace and cached locally for continuity.
- Keep workspace backups somewhere safe before importing a replacement snapshot.
