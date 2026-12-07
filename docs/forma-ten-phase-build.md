# FORMA — Ten-Phase Second-Brain Evolution

## Build principles

- Preserve the original FORMA visual identity and information architecture.
- Keep all experiments on `forma-motion-layer`; do not merge into production as part of this work.
- Reuse the existing private workspace snapshot and versioned sync flow. New persisted records must be registered in both `STORAGE_KEYS` and the legacy-local preservation list.
- Do not add Supabase schema changes for features that fit the existing JSON workspace payload.
- Never infer financial activity. Budget comparisons use only transactions entered by the user.
- Do not label deterministic rules as AI. Explain why a memory or briefing item appears.
- Respect reduced-motion preferences, keyboard access, mobile layouts and touch interaction.
- Treat every Render build and GitHub Actions result as a separate verification gate.

## Phases

1. **Foundation and safety** — audit existing modules, state, local storage, cloud sync and deployment boundaries; preserve the original design and production branch.
2. **Universal Command Centre** — searchable navigation and workspace records, creation actions, keyboard access and non-destructive search.
3. **Daily Intelligence Briefing** — a grounded Home summary of overdue tasks, near-term assessments, today's schedule and active project momentum.
4. **Living Knowledge Graph** — explicit note links plus explainable shared-project, shared-learning and shared-life-area relationships.
5. **Intelligent Memory Resurfacing** — surface older notes only when they relate to active work or are genuinely unlinked and old enough to revisit.
6. **Immersive Focus Environment** — selectable focus sessions, pause/resume, early finish, completed-session history and private workspace persistence.
7. **Financial Intelligence** — category-based monthly limits compared with manually recorded expenses; no assumed bank data.
8. **Living Project Spaces** — dedicated project context, next action, milestones and project-linked notes that feed the knowledge graph.
9. **Adaptive Interface** — responsive navigation, command and focus shortcuts, contextual actions, motion choreography, mobile touch behaviour and reduced-motion support.
10. **Integration and release QA** — unit tests for calculations and relationships, browser smoke/accessibility checks, typecheck, production build, Storybook build and isolated preview verification.

## Data additions

- `forma.v3.focus-sessions`: completed focus session records.
- `forma.v3.budgets`: category and monthly limit records.

Both keys are included in the workspace snapshot contract and local-upgrade preservation path. No database migration is required.

## Verification

- Unit tests cover knowledge graph relationships, budget calculations, memory resurfacing thresholds and focus timer arithmetic.
- Browser smoke and Axe checks cover the public app shell at desktop and mobile viewports.
- Preview deployment is isolated from `main` and the production Render service.
- A phase is not complete merely because its source file exists; it must pass the applicable checks.
