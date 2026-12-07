# KNIGHTFALL — Product Architecture & Experience v1.0

**Status:** Product direction baseline  
**Branch:** `knightfall-rebuild`  
**Scope:** Existing application and infrastructure; staging only  
**Decision:** This document supersedes earlier reference-led design direction where it conflicts with the current product vision.

## 1. Product definition

Knightfall is an all-in-one productivity and personal-development environment: a Second Brain, Student OS, Life Planner and Personal OS working as one connected product.

It is not a bundle of independent mini-apps. It is one operating environment with a shared data model, consistent interaction language, and workflows that move information between learning, planning, knowledge and execution.

**Product promise:** Understand what matters, organize it once, act on it, and see meaningful progress across life.

## 2. Product architecture: one core, four workspaces

### A. Personal OS — the core command layer

The Personal OS is the user's overview and coordination layer, not another duplicate task manager.

Responsibilities:
- Personal direction, priorities and current focus.
- Life areas and responsibilities.
- Cross-system overview and meaningful signals.
- Weekly and monthly reviews.
- Decisions, reflections and long-term objectives.
- Personalization settings and optional assistant behaviour.

It reads from the shared records owned by the specialist workspaces. It should not create parallel copies of tasks, notes, courses or habits.

### B. Life Planner — commitments and execution

Responsibilities:
- Tasks, next actions and inbox triage.
- Calendar, time blocks, routines and recurring commitments.
- Projects, milestones and dependencies.
- Goals and linked actions.
- Daily planning, weekly planning and reviews.

A task has one canonical record. It can appear in Today, a project, a goal, or a course through saved views and relationships—not duplicated records.

### C. Student OS — academic operations

Responsibilities:
- Institutions, terms, courses and course resources.
- Timetable, lectures and attendance where useful.
- Assignments, assessments, exams and deadlines.
- Study plans, revision sessions and learning progress.
- Spaced repetition and active recall.
- Grade tracking and academic review.

Academic deadlines and study actions connect to the shared calendar and task system. Academic notes and resources connect to the Second Brain.

### D. Second Brain — knowledge and retrieval

Responsibilities:
- Universal capture for notes, links, files, ideas and references.
- Inbox processing and classification.
- PARA organization: Projects, Areas, Resources and Archives.
- Notes, collections, backlinks and knowledge relationships.
- Progressive synthesis: raw material → useful insight → applied output.
- Search, retrieval, citations and export.

The Second Brain stores knowledge; it does not become a second task manager. Actionable commitments are promoted into canonical tasks and linked back to their source.

### E. Growth OS — self-improvement and reflection

Responsibilities:
- Habits and routines.
- Personal goals and milestones.
- Reflection journal and periodic reviews.
- Consistency and trend tracking.
- Personal development plans and learning intentions.
- Optional focus sessions and distraction-resistant execution.

Growth data must be descriptive and supportive, not punitive. No fake scores, forced streak mechanics, or shame-based messaging. Progress is derived from actual recorded activity.

## 3. Shared information model

All workspaces use a shared set of canonical entities:

- **Workspace / Profile:** account ownership, preferences and privacy settings.
- **Life Area:** an ongoing responsibility or domain.
- **Goal:** a desired outcome with a timeframe and measurable or observable criteria.
- **Project:** a bounded effort that contributes to one or more goals.
- **Task:** a single actionable commitment with status, due date, recurrence and optional relationships.
- **Event / Time Block:** a scheduled occurrence or protected time.
- **Habit:** a repeatable behaviour with a defined cadence and check-in history.
- **Course / Term:** academic structure.
- **Assessment:** assignment, exam or other graded commitment.
- **Study Session:** planned or completed learning activity.
- **Knowledge Item:** note, source, file, idea or synthesis.
- **Reflection:** journal entry or review.
- **Relationship:** typed links between records, including supports, belongs-to, derived-from, references and blocks.

A record has one owner and one canonical identity. Other workspaces display it through relationships or filtered views. Cross-links must preserve workspace scoping and access control.

## 4. Core workflows

### Capture → Clarify → Connect → Execute

1. Capture any thought, task, source, file or academic item quickly.
2. Clarify its type, meaning, urgency and next step.
3. Connect it to the relevant life area, goal, project, course or knowledge item.
4. Execute the action or develop the knowledge.
5. Review outcomes and update the relevant records.

### Example: academic assignment

An assignment is created once in Student OS. Its deadline appears in the shared calendar. Its work is broken into canonical tasks in Life Planner. Lecture notes and source material live in Second Brain. The Personal OS overview reflects the upcoming deadline and progress. A completed study session contributes to academic activity history.

### Example: personal goal

A goal is created in Personal OS or Growth OS. Its project, tasks and supporting habits are linked—not copied. The Life Planner schedules next actions. The Second Brain stores research and lessons. Reviews summarize progress from real records.

## 5. Navigation and interaction model

Use a stable, predictable application shell:

- **Global command/search:** one place to find records and trigger quick capture.
- **Primary navigation:** Overview, Life Planner, Student OS, Second Brain, Growth OS.
- **Context navigation:** workspace-specific views appear within the selected area.
- **Global inbox:** one capture queue with clear routing and processing states.
- **Universal record inspector:** consistent detail panel for viewing and editing linked records.
- **Quick create:** creates the correct canonical record type without sending users through multiple screens.

Avoid multiple competing sidebars, duplicated navigation trees, hidden horizontal overflow, and actions that change meaning between modules. Desktop can use a dense multi-column layout; mobile must prioritize a clear single-column flow and accessible navigation.

## 6. Experience and visual principles

The product should feel focused, capable, precise and calm.

- Dark graphite / near-black foundation with restrained semantic accents.
- Flat surfaces, fine borders, disciplined spacing and clear typography.
- Strong information hierarchy and aligned numerical data.
- High information density only where it improves scanning.
- Minimal decorative glow, gradients, glass effects and unnecessary 3D.
- Motion communicates state changes; respect reduced-motion preferences.
- Empty states explain the next useful action without fabricating data.
- Every screen has one clear primary action.
- Responsive behaviour is designed, not merely compressed.

**Design process decision:** Do not use external screenshots or reference photos as the design authority. Design the interface from the product's workflows, information hierarchy, accessibility requirements and established design tokens. Any visual exploration must be purpose-built for Knightfall rather than copied from another product.

## 7. Personalization and intelligence

Personalization is optional and transparent. During onboarding, users can choose whether they want an assistant-like layer.

The system may learn from explicit preferences and activity to:
- Surface relevant priorities.
- Suggest useful connections between records.
- Prepare daily and weekly summaries.
- Identify neglected commitments or overloaded schedules.
- Help retrieve and synthesize the user's own knowledge.

It must distinguish facts from suggestions, explain why something is surfaced, allow users to dismiss or correct suggestions, and never silently create or complete commitments.

Core workflows must remain fully usable without an AI API. AI-powered enrichment is an additive capability, not a dependency for tasks, notes, planning or study.

## 8. Data, privacy and engineering constraints

The current application already has authentication, workspace persistence, local-first behaviour, conflict handling and a broad relational schema. Preserve these capabilities.

- Do not replace the current JSONB workspace snapshot until a tested migration proves record parity.
- Do not introduce a second independent store for any existing record type.
- Reconcile repository migrations with the live schema before any relational DDL.
- Introduce typed record access and relationships behind a compatibility adapter.
- Keep all reads and writes workspace-scoped and protected by RLS.
- Preserve encrypted handling for private records; never sync decrypted private content.
- Store file binaries in secured object storage, not in the workspace JSON snapshot.
- Treat OCR, URL extraction, embeddings and AI enrichment as optional services with graceful fallbacks.
- Never modify the shared `forma` project or production data during staging work.

## 9. Delivery sequence

1. **Foundation and isolation:** confirm staging-only backend boundary; preserve auth code and existing app infrastructure; document compatibility constraints.
2. **Product shell and design system:** align navigation, layout, typography, spacing, surfaces, responsive states and accessibility.
3. **Shared records and relationships:** define typed canonical records and relationship contracts without destructive migration.
4. **Personal OS:** build the cross-system command centre and review workflows.
5. **Life Planner:** consolidate tasks, calendar, projects, goals and routines around canonical records.
6. **Student OS:** complete course, assessment, study and revision workflows using shared tasks and knowledge.
7. **Second Brain:** complete capture, PARA, backlinks, retrieval and output workflows.
8. **Growth OS:** integrate habits, reflections, personal goals and meaningful progress signals.
9. **Intelligence layer:** optional summaries, recommendations and semantic retrieval with clear fallbacks.
10. **Quality and release:** verify functionality, persistence, security boundaries, responsive UX, accessibility and visual consistency before staging release.

Each milestone requires working flows, tests and verification. A screen that only looks complete does not count as delivered.

## 10. Definition of done

Knightfall is coherent when:
- Each record has one canonical home and stable identity.
- A task or knowledge item can be surfaced in multiple relevant contexts without duplication.
- The five workspaces share navigation, search, capture and record interactions.
- Student deadlines and personal commitments appear in the same planning system.
- Knowledge can support goals, projects, study and decisions through explicit links.
- Progress indicators are based on real records and explain their calculation.
- Users can understand where to go and what to do without learning five different apps.
- Existing authentication, backups, sync and production remain safe.
- The application works without optional AI services.
