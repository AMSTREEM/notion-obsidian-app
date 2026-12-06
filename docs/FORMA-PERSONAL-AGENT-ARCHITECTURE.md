# FORMA Personal Intelligence & Command Agent

## Product contract

FORMA's assistant is a workspace-aware personal agent, not a generic chat box. It can read the authenticated user's FORMA workspace, reason across the six life pillars, explain recommendations using evidence, and propose or perform validated workspace actions.

The agent is online-only. No local model, Ollama, browser-side API key, or second source of truth is introduced.

## Existing data boundary

The current application stores the workspace as a single authenticated Supabase `workspace_state.payload` snapshot and mirrors it in localStorage for offline continuity. The current payload already contains the semester, courses, classes, study sessions, assignments, tasks, projects, goals, habits, notes, resources, finances, Deen, Physique, skills, focus sessions, and reference-system records.

The agent must read the authenticated user's existing workspace snapshot through Supabase RLS. It must not scan arbitrary users, use a service-role key in the browser, or create a parallel personal-data database. No schema migration is required for the first agent release.

## System topology

```text
FORMA Presence (chat / voice / command composer)
        |
        | Supabase access token + user message + conversation context
        v
Supabase Edge Function: forma-assistant
        |
        +-- authenticate user; enforce per-user rate and payload limits
        +-- load only that user's workspace_state snapshot
        +-- build a task-specific context view
        +-- call provider adapter (Gemini primary; Groq / OpenRouter fallback)
        +-- validate structured tool/action proposals against allow-list
        +-- return answer, evidence, proposed actions, and confirmation requirement
        |
        v
FORMA action executor (client state setters + existing workspace sync)
        |
        +-- validate again; preserve all existing record fields
        +-- write to existing workspace keys
        +-- dispatch forma:local-change for cloud sync
        +-- report success only after local state accepts the change
```

## What the assistant can know

The user can enable workspace-wide intelligence, covering:

- Deen: prayer and remembrance records, Hifz/Muraja'ah progress and intentions.
- Physique: training logs, exercise history, recovery and nutrition records.
- Intellect: semester dates, courses, timetable, study sessions, targets, assignments, exams, prep checklists, grades and attendance where recorded.
- Agency: skills, projects, clients, deliverables and content/work pipeline.
- Wealth: transactions, budgets, commitments, accounts, debts and investment records.
- Character: habits, challenges, reflections, goals and behaviour notes.
- Shared context: tasks, calendar/planner, notes, resources, saved knowledge and review history.

The assistant must distinguish recorded facts from missing information, self-assessments, estimates and suggestions. It must never infer that an empty log means the user did nothing. It must cite the relevant records in plain language (e.g. course, date, task title) when explaining advice.

## Command catalogue

Initial supported actions should include:

| Action | Required data | Default safety |
|---|---|---|
| Create task | title, pillar, date, priority | Execute after clear intent |
| Reschedule task | task ID, new date | Confirm if it displaces a commitment |
| Schedule study session | course ID, topic, date, start, end | Check timetable and session conflicts |
| Add semester course | name; optional code, lecturer, credits | Execute after clear intent |
| Add class to timetable | course, weekday, start, end, room, kind | Reject invalid times and overlaps |
| Add assignment / exam | title, course, due date, kind | Confirm if generated from ambiguous details |
| Create project / goal | title, pillar, next step or target | Execute after clear intent |
| Create reminder / time block | title, date, start, end | Confirm external notifications are not yet supported |
| Review / plan my day | read-only workspace analysis | No confirmation |
| Advise / compare / prioritise | read-only workspace analysis | No confirmation |

Natural-language examples:
- "Add a task to revise integration by parts tomorrow."
- "Schedule a 90-minute study session for MTH 201 on Tuesday at 4."
- "Add these courses for my new semester: ..."
- "What should I focus on today, considering my classes, Salah, training and deadlines?"
- "Move my workout to Saturday, but don't clash with my timetable."
- "Show me where I'm overcommitted and explain why."

## Action safety

Use a strict action allow-list and schema validation. The model never receives raw database credentials and never executes arbitrary SQL, JavaScript, shell commands, or URLs.

- Read-only advice and summaries can run immediately.
- Clear, reversible additions (e.g. a task or study session) may be executed after the user has enabled agent actions.
- Ambiguous details require a clarifying question rather than guessed dates, courses, times or priorities.
- Destructive changes, bulk edits, deleting records, changing financial data, modifying worship records, and external actions require an explicit confirmation preview.
- Timetable and study-session creation must validate time ranges and detect overlaps before saving.
- Every action result must be returned to the conversation; never say "done" before the workspace write succeeds.
- Keep an audit trail of action type, timestamp, and outcome without copying sensitive content into logs.

## Memory

The durable Force memory is stored under `forma.force.memory` inside the user's existing private `workspace_state.payload` snapshot and mirrored in the existing local workspace cache. This avoids a parallel personal-data database and requires no schema migration. Records retain category, source, source reference, confidence, importance, timestamps, tags and relationships. Corrections preserve the superseded record as history; deletion removes the selected record. The Force must not silently promote every conversational detail into permanent memory: only durable, relevant information should be proposed for retention, with provenance and a clear user control to inspect, correct or remove it.

## Provider routing

Implement provider adapters behind one server-side interface. Prefer Gemini when configured and healthy, then Groq, then OpenRouter (or a configured order). Only select models that support the required structured output / tool-calling contract. On provider failure, retry only within bounded limits and report degraded availability honestly. Free tiers have quotas and can change; no unlimited or always-on promise.

All provider secrets live in Supabase Edge Function secrets. Never use `VITE_*` for model API keys. Set request size, timeout, token, per-user rate and spend limits. Do not send workspace records to a provider unless the user has enabled AI workspace access and has been shown the data-processing explanation. Minimise context to what the current question needs, with a workspace-wide read option when the user explicitly asks for cross-pillar advice.

## Voice and proactive intelligence

Voice is a later interface on the same command pipeline. Browser speech recognition and speech synthesis are optional progressive enhancements; unsupported browsers retain text chat. Proactive daily briefings should be opt-in and should never create tasks or move commitments without user approval.

## Delivery sequence

1. **Presence shell + consent:** assistant surface, workspace-access toggle, action permissions, conversation UI and clear offline/provider state.
2. **Read-only intelligence:** authenticated workspace retrieval, context selection, evidence-grounded advice and cross-pillar summaries.
3. **Safe command execution:** task, course, study-session and timetable actions with validation and confirmation previews.
4. **Expanded operations:** assignments, projects, goals, reminders, bulk planning and review tools.
5. **Voice + proactive briefings:** optional voice controls and opt-in scheduled insight delivery.
6. **Reliability:** provider fallback tests, permission tests, RLS verification, rate limits, auditability, accessibility and mobile QA.

## Release boundaries

All work remains on `forma-motion-layer`. Do not merge to `main`, change production Render, or modify Supabase schema/data without explicit approval. The first release should reuse the existing `workspace_state` contract and avoid migrations.
