# FORMA Product Blueprint
Version: 1.0
Status: Phase 01 — architecture baseline
Branch: `forma-motion-layer`

## 1. Product definition

FORMA is a personal operating system that helps a person understand, organise and act on the connected parts of their life. Its central promise is not that it contains many productivity tools. Its promise is that a person can put something into FORMA, find it later, understand how it relates to their life and turn it into useful action without learning a complicated methodology.

**Product principle:** powerful underneath, obvious on the surface.

The Second Brain is the shared knowledge layer across the product. It is not an isolated notes module. Student, Life, Finance and Progress are specialised workspaces that contribute context to and retrieve context from that shared layer.

FORMA should feel like one coherent system, not a bundle of unrelated mini-apps.

## 2. Experience principles

1. **Understandable on first use.** Navigation uses everyday language. Users do not need to know PARA, GTD, CODE or database terminology.
2. **One home for each record.** A task, note, course, transaction or goal has one canonical record. Other workspaces reference it instead of creating copies.
3. **Capture before classification.** Users can save a thought, task, link or reminder immediately. Classification and relationships can be suggested later.
4. **Progressive disclosure.** Show the next useful choice first. Advanced filters, views, methodologies and settings appear when relevant.
5. **Context travels with the user.** A course, project, goal or life area can surface its relevant tasks, notes, resources and history.
6. **Explainable intelligence.** Suggestions identify the records and signals behind them. Users can correct, dismiss or disable suggestions.
7. **No silent consequential edits.** Intelligence may recommend links, dates or priorities; it must not silently rewrite important user records.
8. **Respect user control.** Personalisation and AI assistance are optional. Users can inspect, correct and clear the context used to personalise their workspace.
9. **Useful without an AI service.** Core capture, search, planning, records and review must work without a paid model/API.
10. **Progress means recorded reality.** Never fabricate completion, streaks, scores or trends to make a dashboard look active.

## 3. Primary navigation

The target primary navigation has six destinations:

| Destination | User question it answers | Main responsibilities |
|---|---|---|
| **Home** | What matters now? | Daily orientation, important commitments, relevant context, quick capture |
| **Student** | What is happening with my education? | Semesters, courses, classes, assignments, exams, revision, study sessions, academic notes |
| **Second Brain** | What do I know, remember or want to develop? | Inbox, notes, ideas, resources, highlights, topics, books, knowledge links, archive |
| **Life** | What am I doing with my time and responsibilities? | Tasks, calendar, projects, goals, life areas, habits, routines, journal, personal systems |
| **Finance** | Where does my money stand? | Accounts, income, expenses, budgets, subscriptions, obligations and financial history |
| **Progress** | What is changing over time? | Reviews, milestones, consistency, academic progress, life-area reflections and trends |

A persistent universal action/search entry is available from every destination (keyboard shortcut and visible control). It supports search, navigation and capture. It is not a seventh workspace.

### Contextual destinations

These are useful capabilities, not additional top-level destinations:

- **Focus** is a global action accessible from Home, Life, Student and the universal command.
- **Planner / calendar** lives inside Life, with relevant academic events also visible in Student.
- **Projects and workroom tools** live inside Life; project context can link to Second Brain.
- **Habits and goals** live inside Life; their history contributes to Progress.
- **Reviews and analytics** live inside Progress.
- **PARA, GTD and CODE views** are optional ways to organise or process records inside Second Brain/Life. They are never required onboarding concepts.
- **Settings and appearance** are available from the account/workspace controls.

Users may pin frequently used destinations or actions, but the default navigation remains small and stable.

## 4. Workspace maps

### Home — orientation, not another database

- A concise view of today's commitments and next actions.
- Upcoming classes and assessments when Student is configured.
- Important project/goal context and relevant reminders.
- A small, useful view of progress based on actual activity.
- Capture and universal search always within reach.
- Personalised sections can be hidden, rearranged or enabled as needed.

Home should answer "what matters now?" rather than repeat every metric from every other workspace.

### Student — the academic workspace

- Semester setup and academic calendar.
- Courses and course pages.
- Timetable and class sessions.
- Assignments, exams, quizzes and assessment preparation.
- Revision plan organised by course, topic and date.
- Study sessions and learning history.
- Grades and attendance when the user chooses to track them.
- Lecture notes and course resources connected to Second Brain.
- Academic tasks appear in shared planning through a relationship, not a second independent task.

### Second Brain — the shared knowledge layer

- **Capture inbox:** quick, low-friction intake for thoughts, ideas, links, highlights, questions and things to remember.
- **Notes and pages:** authored knowledge with editing, search, backlinks and history.
- **Resources:** saved external sources with title, URL, type, source notes and archive state.
- **Topics and areas:** lightweight ways to group knowledge.
- **Projects and courses:** contextual collections that reference the real project/course records.
- **Books and reading:** reading state and notes/highlights connected to the knowledge layer.
- **Connections:** explicit links between notes and links to tasks, projects, goals, courses and life areas.
- **Retrieval:** global search, filters, saved views and contextual resurfacing.
- **Archive:** preserves completed or inactive material without deleting useful history.

Processing concepts:
- Capture → clarify → connect → create (CODE / 4Cs-inspired flow).
- PARA is an optional organisation view: Projects, Areas, Resources, Archives.
- GTD is an optional action-processing view: inbox, next actions, waiting, scheduled and completed.
- Users should be able to use plain language and default views without seeing these method names.

### Life — personal execution and responsibilities

- Tasks and next actions.
- Calendar and weekly planning.
- Projects, milestones and next steps.
- Goals and life areas.
- Good habits, routines and consistency records.
- Bad-habit reflection records that help users notice context and choose a constructive next step; avoid shame-based scoring.
- Journal and personal reflections.
- Personal systems such as reading, fitness or relationship tracking only when enabled.
- Focus sessions as an action, not a separate place users must learn.

### Finance — a trustworthy ledger

- Accounts and opening balances.
- Income, expenses and transfers.
- Categories and budgets.
- Subscriptions and recurring obligations.
- Debts and other liabilities, if the user chooses to record them.
- Monthly and period summaries derived from ledger entries.
- Clear distinction between recorded values, estimates and planned budgets.

### Progress — reflection and evidence

- Daily, weekly, monthly, quarterly and annual reviews.
- Goals and milestone history.
- Habit consistency and trends, based on recorded check-ins.
- Academic activity and outcomes.
- Project completion and meaningful work history.
- Life-area reflections / Wheel of Life, optional.
- Insights explain their calculation and underlying records.
- No universal "life score" presented as objective truth.

## 5. Shared record model and relationship rules

The product should behave as one connected workspace. The following is the target conceptual model; it is not a claim that the current code already has one unified database schema.

| Canonical record | Owned by | Can connect to |
|---|---|---|
| Task / action | Life execution | Project, goal, area, course, assessment, note, review |
| Project | Life execution | Area, goal, tasks, notes, resources, milestones |
| Goal | Life execution | Area, projects, tasks, habits, review snapshots |
| Life area | Life execution | Goals, projects, habits, notes, reviews |
| Habit / routine | Life execution | Area, goal, check-ins, reflections |
| Habit event / reflection | Life execution | Habit, date, context, replacement action |
| Knowledge item | Second Brain | Topic, area, project, course, task, goal, resource, other knowledge items |
| External resource | Second Brain | Knowledge items, topics, project, course, reading record |
| Course | Student | Semester, class sessions, assessments, study sessions, notes, resources |
| Assessment | Student | Course, due date, preparation, linked task |
| Study session | Student | Course, topic, date, related knowledge |
| Financial account | Finance | Ledger entries |
| Ledger entry | Finance | Account, category, date, related note/goal where useful |
| Review snapshot | Progress | Period, tasks, goals, habits, study, projects, reflections |

### Important single-record rules

- An assignment remains an academic assessment. If it needs execution tracking, it links to one task using its task relationship; it must not create a second unrelated task.
- A lecture note is a knowledge item connected to its course, not a separate note system with no link to Second Brain.
- A project page is a view of the canonical project and its connected records, not a duplicate project database.
- A saved article/bookmark is a resource record. Notes written about it are knowledge items linked to that resource.
- A finance entry is recorded once in the canonical ledger. Different dashboards and account views derive their numbers from that entry.
- A habit check-in is an event tied to a habit and date. It should not be inferred from an empty day.
- Cross-links should be navigable in both directions where meaningful.

## 6. Universal interaction model

Every screen supports three predictable ways to act:

1. **Navigate:** choose a primary workspace or a contextual destination.
2. **Find:** search across the user's own records, with result types and useful context.
3. **Capture / create:** add a task, note, idea, resource, project or other supported record without first opening its destination.

The capture flow should ask only for the minimum required information. For an ambiguous item, save it safely to the inbox and let the user clarify later. Natural-language interpretation can be added as an optional assist, but it must show the proposed interpretation before committing ambiguous or consequential changes.

## 7. Personal understanding and intelligence

FORMA earns an understanding of a user's life gradually from information the user provides and records they create.

### Context it may learn with permission

- Roles and active responsibilities (for example, student, work, family or personal projects).
- User-selected life areas and goals.
- Preferred planning rhythm and notification preferences.
- Repeated relationships between courses, projects, tasks and knowledge.
- User-confirmed patterns and preferences.

### Intelligence behaviors

- Surface a relevant note while the user is working on a connected project or course.
- Show an assessment alongside its linked preparation tasks and lecture notes.
- Point out a deadline with no preparation plan, as a suggestion rather than an alarmist judgement.
- Resurface an older idea when it relates to a current goal or project.
- Summarise a review period using the user's recorded events.
- Identify potential schedule conflicts or overloaded periods.
- Suggest a next action when a project has no clear next step.

### Trust requirements

- Label observed facts separately from inferred suggestions.
- Explain why a suggestion appeared.
- Allow dismiss, correct, disable and inspect controls.
- Ask before linking or changing records when confidence is not sufficient.
- Never claim to know something the user has not supplied or that cannot be supported by their records.
- Keep personalisation and AI assistance optional; core features continue to work without an AI API.

## 8. Onboarding

Onboarding should feel like a short conversation, not a database setup wizard.

1. **What does life look like right now?** Let the user select applicable roles and responsibilities.
2. **What matters most at this stage?** Choose a few life areas or priorities.
3. **What are you currently working toward?** Add optional goals or projects.
4. **Which spaces should FORMA prepare?** Enable Student, Life, Finance, Second Brain and other relevant workspaces; users can change this later.
5. **How much assistance do you want?** Offer optional personalisation/intelligence with clear explanation and controls.

Do not require a user to fill every module before reaching Home. Empty states should teach the next useful action in plain language.

## 9. Distinct visual and interaction identities

The visual system must not force every workspace into the same dashboard template. Each workspace gets a composition suited to its content:

| Workspace | Layout / interaction character |
|---|---|
| Home | Editorial daily briefing with a strong hierarchy and a clear next action |
| Student | Academic control desk: timetable, assessment runway, course context and revision planning |
| Second Brain | Knowledge workbench: capture inbox, reading/editor pane, linked context and optional graph |
| Life | Planning surface: timeline/calendar, task execution and project/goal context |
| Finance | Ledger-first interface with precise tables, account context and restrained summaries |
| Progress | Review/report layout with history, comparison and explanatory visualisations |

Shared typography, spacing, controls and motion create coherence. The actual page structures, density and visual rhythm should differ according to the work being done. Avoid a repeated hero + four stat cards + generic grid pattern.

## 10. Existing implementation inventory and migration risks

Inspected on `forma-motion-layer`:

- React 19, TypeScript and Vite application.
- `App.tsx` currently owns many shared records and renders Home, Planner, Growth, Student, Second Brain, Workroom, Finance, Life & Work, Insights & Review and Focus Room.
- Existing `CommandCentre` already provides cross-system search/navigation/capture actions.
- Existing `SecondBrainWorkspace` supports notes, resources, inbox, projects/areas, graph view, saved views and note connections.
- Existing `HomeDashboard` presents a daily overview and contextual navigation.
- Student records in the main app include courses, classes, study sessions, assessments, preparation items and semester data.
- A separate `StudentOS.tsx` component also exists with a different StudentData shape. Do not activate or merge it until its data ownership and migration path are explicitly resolved.
- Finance currently has transaction records in the main app and a separate account/entry model in `ReferenceSystems`. This is a potential duplicate-ledger risk and must be reconciled before presenting them as one source of truth.
- `ReferenceSystems` stores journal, life scores, books, accounts, account entries, subscriptions, debts, investments, workouts, routines and visions under a separate local-storage key.
- `CloudApp` syncs a defined set of local-storage keys to the authenticated workspace and supports local cache, backup, conflict detection and merge behavior. Any new persisted key or schema migration must be included in this sync contract and tested.
- Existing themes, reference styles and feature-specific styles are already present. Phase 02 must deliberately replace or refine the visual direction, not stack another superficial CSS layer on top.

### Migration guardrails

1. Do not delete or overwrite existing user data.
2. Before changing record ownership, inventory all local-storage and cloud payload keys.
3. Reconcile overlapping Student and Finance models with explicit, tested migrations.
4. Preserve stable IDs and relationships wherever possible.
5. Add migration versioning and a recoverable backup path before structural data changes.
6. Test local-first behavior, cloud sync, offline use, account switching and conflict resolution after migrations.
7. Keep old data readable until the new canonical path is verified.

## 11. Phase 01 completion criteria

Phase 01 is complete when:

- The six primary destinations and contextual destinations are defined.
- Every existing feature has an intended home.
- The shared record model and cross-link rules are documented.
- The capture, search and navigation model is clear.
- Onboarding and optional intelligence behavior are defined.
- The Student and Finance duplicate-model risks are explicitly addressed.
- The visual identity brief describes distinct page compositions, not just colors.
- The next phase can be implemented without guessing where features or records belong.

## 12. Delivery sequence after this blueprint

- **Phase 02:** visual identity and component language; establish a unique direction and page-specific layout prototypes.
- **Phase 03:** global shell, navigation, universal search/capture and Home.
- **Phase 04:** Second Brain as the connected knowledge layer.
- **Phase 05:** Student workspace and safe academic data reconciliation.
- **Phase 06:** Life workspace and shared execution model.
- **Phase 07:** Finance and habit systems, including ledger reconciliation.
- **Phase 08:** optional intelligence, contextual retrieval and explainable suggestions.
- **Phase 09:** reviews, progress history and life-area reflection.
- **Phase 10:** accessibility, responsive QA, data migration validation, performance and deployment.

This blueprint is the architecture baseline. Implementation should be measured against it; changes to the model should be documented rather than introduced implicitly.
