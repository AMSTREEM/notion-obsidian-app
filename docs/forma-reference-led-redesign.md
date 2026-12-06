# FORMA — 93-reference redesign plan

**Working branch:** `forma-motion-layer`  
**Preview:** `https://forma-motion-preview.onrender.com`  
**Production:** `main` — protected from this work  
**Data boundary:** no Supabase schema, data, auth, or production environment changes.

## Reference re-review

The complete archive at `WhatsApp Unknown 2026-12-02 at 19.14.58/` contains 93 JPEGs. All 93 were reopened and visually reviewed for this pass. The set is a reference library, not a single template to copy. The useful features, information architecture, layout patterns, interaction patterns, and visual material are mapped below.

### Reference inventory and feature coverage map

| Images | Reference family | Useful structures and behaviours to account for |
|---|---|---|
| 1 | Content Hub OS | Content database, platform/channel metadata, quick creation, publishing state, collaboration and performance context |
| 2, 5, 11–22, 28, 31, 73, 87, 89–92 | Second Brain / PARA / CODE | Quick capture; Inbox; Clarify metadata; Connect relations; Create tasks/projects; Projects, Areas, Resources, Archives; archive/restore; linked knowledge; topics; saved views; dashboard quick actions, today's tasks, daily inbox, life areas, this week, in-progress and review |
| 3, 72, 85 | Life Planner | Unified daily planner with task list, events, visual goals, habits, health, journal and right-hand contextual information |
| 4, 23–27, 37, 42, 84 | Finance Manager | Cash-flow trend, monthly income/expense summaries, category breakdowns, income and expense ledgers, account balances, budget targets, monthly reports and quick actions |
| 6 | Second Brain Hub | Getting-started guide, template gallery, previews, resource links and feedback |
| 7 | Travel Planner | Trips, destinations, stays, itinerary, travel budget, countdown and memories |
| 8–10, 28, 31 | Project management / PARA | Structured projects, areas, resources, archives, dense dark workspaces, linked work and tablet-scale composition |
| 13–17 | PARA setup sequence | Archive database; Areas with active/paused state; Projects with status, deadline and Area relation; minimal Inbox with New/Processed state; relational linking |
| 18–22 | CODE capture workflow | Capture task/note/project/highlight/reference; clarify properties; connect related pages; create actionable outputs; repeatable process |
| 29–32 | Time and focus widgets | Live countdown; year/month/week/day/quarter progress; Pomodoro, short/long breaks, start/reset/settings |
| 33–35 | Creator Hub / Life Dashboard / Habit Tracker | Content planning, whole-life dashboard and repeatable habit matrix |
| 36, 41, 52 | Wheel of Life | Radar/spider assessment with editable life-area ratings and visible category labels |
| 38, 44, 58 | Task and project management | Table/board/calendar views, project status, deadlines, progress, owners/context and nested tasks |
| 39 | Subscription tracker | Subscription cards/list, renewal dates and monthly calendar |
| 40, 48 | Book tracker | Cover/gallery and table views, reading states, progress, highlights and linked notes |
| 43, 60 | Personal / Relationship CRM | Contact cards, relationship context, last contact, birthdays, follow-ups and interaction history |
| 45, 47 | Weekly planner / to-do | Seven-day layout, daily columns, one-week-at-a-glance task planning |
| 46, 49, 53, 64, 93 | Habit trackers | Dense habit rows, daily completion matrix, streak/progress summaries and weekly check-in history |
| 50 | Workout tracker | Workout scheduling and exercise history with sets, reps and load |
| 51, 57 | Journal / reflection | Dated entries, categories, daily notes, weekly/monthly reviews and reflection prompts |
| 54 | Spaced repetition | Reading/review queue, due dates and scheduled review cadence |
| 55, 59 | Goal and 12-week planning | Quarterly/12-week outcome, weekly actions, goal tracker and execution check-ins |
| 56 | Monk Mode Navigator | Focus period, non-negotiables and weekly execution plan |
| 61–65, 69, 77, 86 | Student Life OS | Semester overview, course gallery, assignments with due dates/status, exam prep, study sessions/log, timetable, resources, notes and academic goals |
| 66–68, 74 | Mobile task/finance access | Focused mobile task inbox, compact project list and spending summary with quick-add |
| 70–71 | Calendar and content pipeline | Database-connected calendar; channel filters; Inbox, Today, Upcoming, Calendar, Pipeline, Backlog and All views |
| 75–83 | Theme materials | Onyx/mineral charcoal; Alabaster/warm white; amethyst violet; black/white architectural contrast; burgundy/rose; cool steel-sky. These are material/palette references, not page layouts. |
| 88–90 | Second Brain 6.0 dashboard | Dense dark home dashboard with quick actions, daily progress, today's tasks, daily inbox, life areas/topics, monthly finance, review section, this week and in-progress |
| 91 | Method synergy | GTD for capture/execution, PARA for organisation, Wheel of Life for life-area structure, maintenance/review for long-term usefulness |
| 92 | Knowledge structure | Personal development, hobbies, environment, health/fitness, business, finance, relationships, storage, archive and inbox with meaningful subdivisions |
| 93 | Stack Habit Tracker | Dark, compact habit matrix with a long list of habits, daily completion columns and progress indicators |

## Product architecture

FORMA remains one connected personal operating system. Shared shell and common interaction language; dedicated workspace compositions rather than one generic dashboard repeated everywhere.

### Shared shell
- Persistent desktop sidebar with clear primary destinations, grouped specialist destinations, active state and account/sync status.
- Compact top command bar: breadcrumb, global search/command centre, quick capture, focus, appearance and sync state.
- Responsive mobile navigation and capture controls; no horizontal overflow or nested double scrollbars.
- One spacing, typography, border, elevation and motion system. Theme tokens change materials/colour, not component geometry or readability.
- Accessible keyboard navigation, focus visibility, semantic headings, labelled controls, reduced-motion support and contrast checks.

### Workspace rebuilds

| Workspace | Reference-led target composition | Data and behaviour |
|---|---|---|
| Home / Daily desk | Second Brain 6.0 inspired command centre: daily progress, week strip, priorities, inbox, in-progress projects, life areas, deadlines, practices and review | Existing tasks, habits, goals, notes, projects, classes, study sessions and assignments; no fabricated records |
| Planner | Day / 7-day week / month calendar / board / all-task database; dense property rows and calendar cards; drag/drop and quick reschedule | Existing task records, dates, areas, priority, recurrence, completion and linked assessments |
| Second Brain | Dashboard plus PARA databases; CODE capture/clarify/connect/create; list/gallery; properties, relationships, saved views, archive, related content | Existing notes/resources/projects/tasks/areas and bidirectional note relations |
| Workroom | Projects database with table/board, status, next action, milestones, linked notes and project detail space | Existing projects and milestones; drag/drop status and next action editing |
| Student | Three-column student desk: course gallery and semester context; assignments/revision in centre; timetable, study log and quick actions in context rail | Existing courses, assignments, classes, study sessions, study goals and resources |
| Finance | Finance manager: monthly cash flow, category split, accounts, income/expense ledger, budgets, subscriptions, debt and investments | Existing transactions and budget data plus existing account/obligation records; avoid duplicate sources of truth |
| Growth / Life | Habit matrix, goal planning, 12-week cycle, Wheel of Life radar, weekly practice and review | Existing goals/habits/challenges/life scores; show actual completion only |
| Life & Work | Purposeful specialist registers: relationships/CRM, journal/reviews, reading, creator studio, subscriptions, debts/investments, training/routines, journeys and templates | Existing ReferenceSystems records; searchable, filterable, relational and editable |
| Insights & Review | Weekly/monthly review, activity trends, life-area balance and honest reflection | Derived from actual records; label empty or partial periods honestly |
| Focus Room | Calm timer with Pomodoro/short/long break, intention, session history and soundless focus by default | Existing focus session persistence |

## Implementation sequence

1. **Foundation and safety:** preserve branch boundary; map app state and storage; identify existing features before replacing UI; centralise shared visual tokens and shell.
2. **Core daily workflows:** Home, Planner and Second Brain, with genuine interactions and data.
3. **Deep workspaces:** Student, Finance, Workroom and Growth/Life; use each reference family’s own layout, density and database properties.
4. **Specialist systems:** CRM, journal/reviews, books/highlights, creator pipeline, subscription/debt/investment, training, travel, countdowns and 12-week cycles.
5. **Theme and motion system:** distinct reference-led materials; motion used for state transitions, drag feedback, reveals and overlays, never as decoration that obscures content.
6. **Quality pass:** TypeScript, tests, production build, browser checks at desktop/tablet/mobile widths, keyboard and screen-reader semantics, axe scan, reduced motion, empty/loading/error states and persistence regression checks.
7. **Reference sign-off:** each feature is marked implemented, tested and visually compared separately. “100%” is reserved for a checklist with no known omissions or unverified claims.

## Toolkit adoption decision

The current project already has React 19, Vite, TypeScript, Lucide React, dnd-kit, Floating UI, Radix primitives, cmdk, Sonner, Embla, Motion, Recharts, axe-core, Playwright, Storybook and Tailwind v4 dependencies. Do not install duplicate packages or swap a working stack without a specific benefit.

| Requested project | Decision |
|---|---|
| ui-ux-pro-max-skill | Adopt as a design-review skill/reference in the repository after checking its upstream licence, install method and supported agent format |
| Penpot | Use as an optional open-source design/prototyping workspace; not an application runtime dependency |
| shadcn/ui | Use selectively for accessible component patterns; avoid wholesale replacement of existing FORMA components |
| Radix UI | Already present; use existing primitives where they solve interaction/accessibility needs |
| Tailwind CSS | Already present in dependencies; verify actual Vite/CSS integration before adding utility classes |
| Lucide | Already present through lucide-react; use consistent icon family |
| Motion | Already present; use restrained, reduced-motion-aware transitions |
| Magic UI | Evaluate individual components only; avoid decorative effects and duplicate animation abstractions |
| Floating UI | Already present; use for anchored menus/popovers/tooltips where needed |
| cmdk | Already present; retain for command centre |
| Sonner | Already present; use for concise action feedback |
| Embla | Already present; use only for genuine carousels/galleries |
| dnd-kit | Already present; use for accessible sortable/drag-and-drop views |
| Recharts | Already present; use for finance, habit and life-area charts |
| Storybook | Already present; use for visual component review if configured |
| axe-core | Already present; run accessibility checks |
| Playwright | Already present; use for browser regression and responsive screenshots |

## Completion gates

A workspace is not complete because a component exists. Each gate must be evidenced:
- Correct reference features and page hierarchy are present.
- Layout is materially distinct where the references are distinct.
- All displayed values come from actual persisted data or clearly labelled derived calculations.
- Add/edit/delete/complete/filter/sort/relate/archive/restore interactions work where applicable.
- Desktop, tablet and mobile layouts are usable.
- Typecheck, unit tests and build pass.
- Browser workflows and keyboard accessibility pass.
- Screenshots are compared against the reference family and corrections are applied.
- Production branch and Supabase remain unchanged.

## Explicit non-goals / guardrails
- No fake transactions, tasks, contacts, study sessions, ratings, habits or progress.
- No schema migration, data reset, auth rewrite or production deploy.
- No destructive removal of existing workflows simply to make the UI look cleaner.
- No forced pixel-match claims for low-resolution reference screenshots; target feature, hierarchy, density, alignment and interaction fidelity.

## Implementation checkpoint — staging

The following changes are now on `forma-motion-layer` and have passed the Render production build for the preview service (44 unit tests, TypeScript project build and Vite production build):

- **Home / Daily desk:** replaced the prior stacked Home page with a dedicated responsive command dashboard using actual tasks, habits, goals, notes, projects, classes, study sessions and assignments.
- **Second Brain:** added an Overview destination and CODE workflow strip; dashboard panels for incoming captures, this week's tasks, projects in motion, recorded monthly income/expenses, PARA life areas and recently updated notes; saved views are connected to the existing workspace snapshot state; deep links from memory/other spaces can select a note.
- **Student:** applied a contextual main/rail layout while preserving the existing semester, course, timetable, study-plan, exam-prep, workload and assignment records and controls.
- **Finance:** applied a more structured dashboard grid for the monthly cash-flow and category view, budgets, six-month trend and transaction ledger; existing transaction and budget state remains the source of truth.
- **Life & Work:** added a Life Dashboard overview that links to the existing Wheel of Life, journal/reviews, CRM, reading room, creator pipeline, money systems, and training/routines registers.
- **Planner:** existing Day, Week, Month, Board and All views, date navigation, drag-to-reschedule, classes, study sessions and deadline rail were retained after inspection.
- **Workroom:** existing Planning / Active / Paused / Done board, milestone checklists, project progress and project detail spaces were retained after inspection.
- **Specialist registers:** existing CRM, reading/highlights, content pipeline, finance obligations, routines, travel itineraries, 12-week cycles and countdowns remain available through Life & Work.


- **Life-area relationships:** projects now have an explicit Area property; the Workroom creation form and Project Space can set it, note-to-project conversion preserves it, and Home / Second Brain area summaries use the relation rather than guessing from free text.
- **Workroom interaction:** replaced the project board's mouse-only drag handlers with dnd-kit pointer and keyboard sensors, explicit stage drop zones, a status-select fallback and screen-reader move announcements.
- **Finance:** added a separate income-source donut/category breakdown alongside the expense breakdown; the dashboard now gives income, expenses, budget and six-month trend their own visual spaces.
- **Life & Work overview:** includes journey/cycle and template navigation in addition to the life wheel, CRM, reading, creator, money and training panels.
- **Home motion:** uses a restrained Motion entrance and respects the reduced-motion preference.

### Remaining gates — not signed off yet

- Visual/browser screenshot comparison at desktop, tablet and mobile widths has not yet been completed in an interactive browser session.
- Audit each page's exact reference-level information density, field/property completeness, empty states and interaction coverage; do not infer 100% from the component inventory.
- Verify mobile shell and all theme combinations, including Dark Knight, Onyx, Burgundy, Amethyst, Black & Cyan, Porcelain, Sandstone and Slate.
- Add Playwright workflow coverage and axe checks for the rebuilt workspaces, then run the browser suite.
- Review current dependency audit findings; do not run breaking `npm audit fix --force`.
- Toolkit adoption remains deferred until the feature and visual sign-off gates are complete. Existing installed packages should be reused; Penpot is a design tool rather than a runtime dependency.
