# FORMA — Product Information Architecture v1

This is the product structure, not a visual styling specification. It supersedes the earlier styling-first interpretation of the redesign.

## Product model

FORMA is a personal operating environment. Its primary navigation represents the major contexts in which a person operates; it is not a list of every feature or database.

### Primary navigation

1. **Today** — the daily starting point. A live, selective briefing assembled from other spaces. It owns no duplicate tasks, goals, habits, deadlines or notes.
2. **Plan** — time and commitments. Calendar, agenda, task execution, recurring commitments and time-blocking. This is the canonical home for general tasks and the calendar.
3. **Life** — personal direction and repeatable practices. Life areas, goals, habits, routines, behaviour observations, journal and personal challenges. This absorbs the current Growth page; do not keep Growth as a second destination.
4. **Learn** — academic and deliberate learning. Terms/semesters, courses, class timetable, assignments, exams, study plans, learning topics and academic progress. This is the canonical home for academic records.
5. **Knowledge** — the second brain. Inbox, notes, highlights, resources, bookmarks, connected ideas, collections and writing. This is the canonical home for knowledge records.
6. **Projects** — outcomes being actively built. Project briefs, milestones, status, dependencies, linked tasks and next actions. This replaces the generic Workroom label.
7. **Money** — personal financial records. Accounts, transactions, budgets, recurring commitments and reports.
8. **Review** — weekly/monthly reflection and evidence-led insights across the other spaces. It reads from canonical records; it does not create parallel tracking systems.

**Focus is a mode, not a top-level workspace.** Launch it from the global command/action area and from a task, study session or project. It should retain context and return the user to where they came from.

### Global utilities (available consistently, not competing workspaces)

- Search / command palette: find and navigate across all records.
- Quick capture: one entry point with smart type selection; route the created record to its canonical owner.
- Notifications / attention queue: only items needing action, not another dashboard.
- Account, sync and appearance settings.
- Focus mode.

## Canonical ownership rules

| Record | One canonical home | Other spaces may show |
|---|---|---|
| General task | Plan | Today, Life, Learn, Projects, Review |
| Calendar event / time block | Plan | Today, Learn |
| Course / class / assignment / exam / study plan | Learn | Today, Plan, Review |
| Goal / life area / habit / routine / journal | Life | Today, Plan, Review |
| Project / milestone / project brief | Projects | Today, Plan, Life, Review |
| Note / highlight / resource / bookmark | Knowledge | Today, Projects, Learn |
| Account / transaction / budget / recurring payment | Money | Today, Review |
| Review / reflection / insight | Review | Relevant source workspace |

A linked record is referenced, not copied. A calendar projection of an assignment is not a second assignment. A project next action is a linked Plan task, not a separate task object. A goal's progress is evidence from linked tasks, projects and practices, not a manually duplicated progress tracker.

## Page composition contracts

### Today — daily briefing, not a metrics wall
- **Top:** date, short contextual greeting and one clear capture/action entry point.
- **Main column:** a single ordered "Today" stream combining time commitments and next actions, grouped by time or priority.
- **Side rail:** attention queue (overdue/approaching deadlines, unresolved inbox items) and one concise direction/momentum signal.
- **Lower section:** only a small number of active outcomes that matter now (linked projects/goals); no repeated full registers.
- The user should be able to act from this page without navigating away for routine completion, but editing a record opens its owner workspace.

### Plan — schedule first, task management second
- **Primary canvas:** Day / Week / Month / Agenda view. One selected date controls the context.
- **Adjacent rail:** selected-day agenda, unscheduled tasks and a compact capture control.
- **Task register:** a deliberate secondary view, not a second competing page.
- Student classes and assessments appear as linked calendar overlays. Editing academic source details routes to Learn.
- Remove duplicated task forms and duplicated task registers.

### Life — personal direction and practice
- **Overview:** life areas and active goals, with a clear distinction between direction (goals) and practice (habits/routines).
- **Goals:** outcomes, linked projects, tasks and evidence.
- **Practices:** habits and routines, check-ins and realistic weekly cadence.
- **Journal / observations:** reflective records and behaviour patterns.
- Specialist tools are secondary tabs or contextual panels, not unrelated cards in one long feed.
- Current Growth content is reorganised here. Do not retain both Life & Work and Growth as peer destinations.

### Learn — academic command centre
- **Top context:** active term and next academic deadlines.
- **Main:** course list / course detail with timetable, topics, assignments, exams and study sessions connected to that course.
- **Schedule:** class timetable and study blocks are shown in Plan as projections; Learn owns their academic details.
- Avoid rendering the same full deadline/task list in both Learn and Plan.

### Knowledge — capture to useful knowledge
- **Inbox:** unprocessed captures first.
- **Library:** organised notes, highlights, resources and bookmarks.
- **Connections:** backlinks, related notes, topics and project/course references.
- **Editor / reader:** focused surface for creating and working with one item.
- PARA/collections are organisational views over the same records, not separate copies of records.

### Projects — outcomes and execution
- **Portfolio:** active / paused / completed projects grouped by status or area.
- **Project detail:** brief, intended outcome, milestones, linked tasks, resources and next action.
- Task completion occurs in Plan; project detail shows the same linked task state.
- Remove separate project-board and project-space experiences if they represent the same project records; combine their capabilities into one coherent project context.

### Money — ledger and decisions
- **Overview:** balances/period summary only when supported by real records.
- **Ledger:** transactions are the core source of truth.
- **Planning:** budgets and recurring commitments connected to the ledger.
- **Reports:** trends derived from recorded transactions, never fabricated projections.

### Review — reflection over evidence
- Weekly/monthly review, wins, lessons, patterns and next-period intentions.
- Insights are computed from the canonical records above.
- No duplicate habit, goal, task or finance tracking controls here.

## Interaction rules

- Every record has one obvious creation route and one canonical detail/editing home.
- Global quick capture is type-aware and routes to the correct owner; contextual create actions may exist inside that owner.
- Cross-links open the original record in its owning workspace.
- A contextual summary is not a second copy of the full feature.
- Use progressive disclosure: overview first, detail on demand, advanced tools behind a clearly named secondary view.
- Empty states explain the next useful action and the reason the area exists; they do not show fake sample activity.
- Keep user data, record identifiers, local storage, cloud payload shape and existing business logic intact during the structural migration.

## Migration order

1. Rename and remap the existing destinations to this model, preserving routes/state compatibility.
2. Merge Life & Work and Growth into one Life information architecture; remove duplicated concepts, not underlying user records.
3. Consolidate Plan around one calendar context and one task register; make Learn deadlines/classes linked projections.
4. Combine project portfolio and project detail capabilities into one Projects workspace.
5. Recompose Today as a briefing that reads from canonical workspaces.
6. Recompose Knowledge and Money around their canonical record flows.
7. Rebuild Review to read across the system.
8. Run data-preservation, route, keyboard, responsive, browser interaction and visual regression tests before preview deployment.

## Non-goals

- Do not start by changing colours, gradients, shadows, typography or card radius.
- Do not add more dashboard widgets to compensate for unclear hierarchy.
- Do not make every feature a top-level navigation item.
- Do not delete user records or rewrite cloud schemas as part of the presentation redesign.
- Do not enable or deploy this branch to production.
