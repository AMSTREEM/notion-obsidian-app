# KNIGHTFALL — Foundation & Operating Architecture
Status: Phase 01 implementation started
Working branch: `knightfall-rebuild`
Base: `forma-motion-layer`
Deployment boundary: isolated preview only. Do not modify production, main, Supabase schema/data, authentication configuration, or credentials.

## Product identity
KNIGHTFALL is a personal operating system for intentional self-development, capable work, physical training, learning, spiritual practice and personal operations. Its visual identity draws from the volcanic atmosphere of Mustafar: near-black obsidian, warm ember, restrained crimson, volcanic ash and pale mineral typography. The character reference is aesthetic and aspirational; the product promotes self-command, sound judgement, meaningful relationships and faith rather than emotional detachment or harm.

## Reference-led design requirements
The supplied references establish the product grammar:
- Second Brain structure: life areas, folders, subfolders, resources and archives.
- Student Life OS and Finance Manager: specialist dashboards with their own information hierarchy.
- GTD + PARA + Wheel of Life: connected organising methods with distinct responsibilities.
- Second Brain 6.0: quick actions, daily status, life areas, inbox, reviews and weekly planning.
- Productivity Vault and STACK: habit streaks, consistency grids, statistics, goals, projects and calendar views.
- Focus Mode: a separate distraction-resistant execution environment.

These are composition and interaction references, not templates to copy literally.

## Governing 4C cycle
1. Capture — collect tasks, ideas, notes, resources and observations with low friction.
2. Clarify — decide what each item is, what it means, and whether it needs action.
3. Connect — link information to life areas, goals, projects, habits and knowledge.
4. Create — execute, learn, build, publish, practise and reflect.

The 4C cycle is a system-wide workflow, not four isolated pages.

## Complementary frameworks
- 4C governs information flow.
- PARA governs where reference material and active work live.
- GTD governs commitments, next actions and reviews.
- Wheel of Life provides an assessment lens across the user's life areas.

## Core connected systems
- Command Centre: current priorities, daily status, schedule, inbox and meaningful next action.
- Habits: daily/weekly cadence, consistency history, streaks and trend views.
- Goals: long-range outcomes, milestones and linked projects/habits/tasks.
- Projects: outcomes, status, milestones, next actions and supporting resources.
- Tasks: capture inbox, today/upcoming, priority, recurrence and links to projects/goals.
- Reflection Journal: daily and periodic reflection, lessons, wins and next commitments.
- Sith Mode: a focused execution environment with mission, task queue, timer, session record and reflection.
- Second Brain: notes, resources, PARA collections, connected knowledge and archive.
- Life Areas: Deen, physical development, intellect, enterprise, wealth, environment, relationships and character as adaptable domains, not a rigid scorecard.

## Visual system
- Canvas: near-black obsidian (#030201).
- Panels: charcoal-brown (#0c0907 / #14100d).
- Primary accent: Mustafar ember (#d45b32).
- Highlight: volcanic flare (#ed8b55).
- Secondary: ash / warm mineral (#b8a99a).
- Borders: low-contrast warm hairlines.
- Typography: clear contemporary sans for interface, editorial display sparingly, monospaced metadata.
- Motion: deliberate state transitions, restrained ambient motion, useful hover/focus feedback; always honour reduced-motion preferences.
- Layout: dense when it helps scanning, generous internal padding, aligned columns, stable spacing tokens, no text touching panel edges.

## Implementation boundaries
- Preserve existing record ownership, local storage keys, cloud snapshot shape, authentication and sync behaviour.
- Do not seed fake tasks, habits, goals or performance metrics.
- Do not run database migrations or alter production services.
- Build on a separate branch and verify with tests/typecheck/build before preview deployment.
