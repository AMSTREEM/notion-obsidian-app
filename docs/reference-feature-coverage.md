# FORMA reference feature coverage contract

Status: baseline inventory created from the 93 reference images. This is an acceptance checklist, not a claim that every item is already implemented. Each item must be mapped to an existing working feature, implemented as a real feature, or explicitly marked as a duplicate/alternative with its equivalent recorded. No useful reference feature may silently disappear.

## Coverage rules

- 100% identifiable useful feature coverage is required before the redesign is called complete.
- Coverage means discoverable, functional, connected to real workspace data, and usable on desktop and mobile where relevant.
- A decorative card, static mock chart, placeholder row, or dead button does not count.
- Preserve existing user data and cloud-sync compatibility. Do not change Supabase schema or production for this work.
- Every item receives an evidence status during implementation: Existing / Partial / Missing / Verified. "Verified" requires a working interaction and a test or browser check.
- Duplicate presentations may share one underlying record and workflow; do not create duplicate data models merely to imitate screenshots.

## A. Universal workspace and second brain

Reference images: 2, 5, 6, 10–22, 28, 29, 70–74, 88–92.

- [ ] Universal quick capture from anywhere: task, note, project, highlight, reference/resource, bookmark.
- [ ] Capture inbox with New / Processed states and a clear processing workflow.
- [ ] Clarify captured items with title, type, area, project, tags and useful metadata.
- [ ] Convert captured ideas into actionable tasks or projects without retyping.
- [ ] Connect notes, projects, tasks, areas, courses and resources through explicit relationships.
- [ ] Second Brain home / getting-started hub with useful entry points, templates, resources and help.
- [ ] Notes and pages with editable content, type, tags, updated date and linked records.
- [ ] Topics / collections / notebooks with related notes grouped together.
- [ ] PARA structure: Projects, Areas, Resources, Archives.
- [ ] CODE workflow: Capture, Organise, Distil, Express.
- [ ] Project records with status, deadline, area, progress and next action.
- [ ] Area records for ongoing responsibilities with active / paused state and related projects.
- [ ] Resource library for articles, books, videos, courses, websites and references.
- [ ] Archive views for archived pages, notes, notebooks and resources, with archive date and type.
- [ ] Backlinks / related records and a navigable knowledge graph.
- [ ] Memory resurfacing with a visible reason why an item returned.
- [ ] Saved reading / watch-later queue and reference inbox.
- [ ] Database views appropriate to the record: table, board, gallery, calendar and timeline.
- [ ] Filters, sorting, grouping, search and saved views.
- [ ] Quick preview / open-in-context for notes and records.
- [ ] Workspace appearance settings and light/dark mode.

## B. Home, life planner and daily operations

Reference images: 3, 28–32, 34, 45, 47, 55, 56, 59, 72–73, 85, 88–90.

- [ ] Daily command centre with today's priorities and next actions.
- [ ] Daily briefing grounded in actual overdue tasks, schedule, assignments and active projects.
- [ ] Today / upcoming / overdue task views.
- [ ] Calendar with day, week and month views.
- [ ] Weekly planner with one column/section per day.
- [ ] Drag-and-drop task rescheduling and supported reordering.
- [ ] Calendar entries connected to tasks, assignments, study sessions and content schedule.
- [ ] Task list and task board with status, priority, due date and area/project.
- [ ] Task completion, edit, reschedule and safe undo for destructive or accidental actions.
- [ ] Vision board / life direction view.
- [ ] Goals with targets, milestones, due dates and linked next actions.
- [ ] Daily / weekly / monthly / quarterly / yearly progress widgets.
- [ ] Countdown widget with days, hours, minutes and seconds.
- [ ] Life-area overview and six life pillars.
- [ ] Weekly planning and review workflow.
- [ ] Routines and daily non-negotiables.
- [ ] Mobile-friendly quick actions and compact planner navigation.

## C. Focus, time and personal discipline

Reference images: 30, 32, 35, 46, 50, 56, 59, 64, 93.

- [ ] Focus timer with configurable work duration.
- [ ] Short and long breaks, start, pause, resume, reset and settings.
- [ ] Completed focus-session history.
- [ ] Focus sessions linked to tasks, projects, courses or goals where useful.
- [ ] Pomodoro-style session cycles and clear current-session state.
- [ ] Habit tracker with daily completion matrix.
- [ ] Weekly habit view and target-per-week support.
- [ ] Streaks and historical completion records.
- [ ] Habit grouping by life area/category.
- [ ] Habit progress indicators derived from actual completion history.
- [ ] Bad-habit / self-control log with trigger, replacement and reflection.
- [ ] Challenges with duration, start date and completed days.
- [ ] Workout scheduling and training history.
- [ ] Routines and non-negotiables view.
- [ ] Spaced-repetition / scheduled review queue for saved learning and resources.

## D. Finance manager

Reference images: 4, 23–27, 37, 39, 42, 66, 84.

- [ ] Finance dashboard with income, expenses, net position and month context.
- [ ] Quick actions for new income, expense, transfer, budget, investment, debt and subscription.
- [ ] Income records with date, source/category and amount.
- [ ] Expense records with date, category and amount.
- [ ] Transaction table with filters, sorting and month selection.
- [ ] Monthly income / expense totals calculated from entered transactions.
- [ ] Income and expense category breakdowns with distinct charts.
- [ ] Main historical trend chart over time.
- [ ] Account list with account type and balance.
- [ ] Transfers between accounts with correct balance handling.
- [ ] Monthly budgets by category with planned vs actual spending.
- [ ] Monthly report and historical comparison.
- [ ] Subscription tracker with provider, price, billing cycle and renewal date.
- [ ] Subscription calendar / upcoming renewals.
- [ ] Debt tracking.
- [ ] Investment records / portfolio overview (manual records only unless a verified integration exists).
- [ ] Mobile finance summary, compact chart, recent transactions and quick-add.
- [ ] No invented financial data, inferred bank activity or fake charts.

## E. Student OS and learning

Reference images: 38, 48, 54, 61–65, 69, 86.

- [ ] Student dashboard with semester context and academic priorities.
- [ ] Course gallery/list with course names, codes, lecturers, credits and visual identity.
- [ ] Course detail pages with linked resources and notes.
- [ ] Assignments with due date/time, course, weight, priority, status and details.
- [ ] Exam schedule with date, time, venue and course.
- [ ] Exam / assessment preparation checklist.
- [ ] Revision planning and scheduled review sessions.
- [ ] Study calendar and timetable with lectures, tutorials and labs.
- [ ] Study session logging with date, start/end, topic and duration.
- [ ] Study goals / target hours by course.
- [ ] Study streak and progress based on recorded sessions.
- [ ] Academic goals and milestones.
- [ ] Course notes and research resources.
- [ ] Reading list / book tracker with covers and reading status/categories.
- [ ] Book highlights and linked notes.
- [ ] Study task list and assignment pipeline.
- [ ] Study timer / focus entry point.
- [ ] Mobile access to assignments, course details, calendar and quick actions.

## F. Projects, work and creator systems

Reference images: 1, 8–10, 15, 18, 28, 38, 44, 58, 70–71, 88–90.

- [ ] Projects dashboard with Planning / Active / Paused / Done states.
- [ ] Project detail / project space with outcome, context and next action.
- [ ] Milestones and project progress derived from milestone state.
- [ ] Project-linked tasks, notes, resources and life areas.
- [ ] Project board with drag-and-drop status changes.
- [ ] Nested or grouped tasks where the current data model supports them.
- [ ] Clients / contacts associated with work and projects.
- [ ] Deliverables and due dates.
- [ ] Content pipeline with idea, draft, scheduled and published states.
- [ ] Content calendar with channel/platform categories.
- [ ] Creator dashboard for published content and upcoming work.
- [ ] Collaboration / feedback entry points where actual collaboration exists; otherwise clearly omit unsupported multi-user claims.

## G. Life review, wellbeing and relationships

Reference images: 3, 33–36, 41, 43, 45, 49–57, 59–60, 90–91.

- [ ] Six life-area / Wheel of Life assessment with editable scores.
- [ ] Radar chart based on user-entered life-area scores.
- [ ] Life-area detail with goals, habits, projects and review history.
- [ ] Journal entries with date, category and reflection.
- [ ] Daily / weekly / monthly / quarterly review prompts and saved responses.
- [ ] Wins, lessons and next actions in review records.
- [ ] 12-week goal planning and weekly execution tracking.
- [ ] Relationship / personal CRM contacts with profiles and associations.
- [ ] Birthday tracking and upcoming dates.
- [ ] Follow-up reminders and contact history.
- [ ] Health / workout scheduling and history without fabricated health metrics.
- [ ] Progress dashboard with meaningful trends and explanations.
- [ ] Review insights that link back to the underlying records.

## H. Navigation, interaction and usability details

Reference images: all, especially 6, 11–22, 29–32, 38, 45, 61–74, 88–93.

- [ ] Global search across supported workspace records.
- [ ] Keyboard-accessible command/search interface.
- [ ] Keyboard navigation and visible focus states.
- [ ] Contextual quick actions on relevant pages and records.
- [ ] Mobile navigation and mobile-specific page compositions, not just scaled desktop.
- [ ] Touch-friendly drag / reschedule interactions with non-drag alternatives.
- [ ] Clear empty states with a useful first action.
- [ ] Onboarding / getting-started guidance.
- [ ] Clear status, date, category and relationship metadata.
- [ ] Confirmation or undo for destructive actions.
- [ ] Loading, offline, sync-conflict and saved states communicated clearly.
- [ ] Reduced-motion support and purposeful motion, not decorative animation overload.
- [ ] Accessible labels, contrast, keyboard operation and responsive overflow handling.

## I. Reference-to-product mapping and completion ledger

For each item above, record:
- Current component / route / state key.
- Existing / Partial / Missing / Verified.
- Implementation commit or test evidence.
- Desktop and mobile verification notes.
- Data-preservation / cloud-sync impact.

Do not mark an item Verified based only on source code existing. It must be exercised in the interface and have appropriate test coverage.
