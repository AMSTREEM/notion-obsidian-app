# FORMA implementation audit — baseline checkpoint

Date: 2026-12-04
Working branch: `forma-motion-layer`
Scope: source-level audit against `FORMA-93-REFERENCE-REBUILD-PLAN.md` and `reference-feature-coverage.md`.

> This is an evidence log, not a completion claim. A component existing in source is not proof that its full workflow, persistence, responsive behaviour, accessibility, or reference fidelity is verified.

## Reference review checkpoint

The existing 93-reference inventory has been re-read by reference family:
- 01–10: complete personal operating systems, dashboards, travel, PARA and onboarding.
- 11–22: CODE/PARA capture, clarification, relations and archive.
- 23–27: finance ledger, categories, budgets, accounts and trends.
- 28–32: navigation, countdowns, progress and focus timer.
- 33–42: creator, life, habit, Wheel of Life, projects and finance.
- 43–60: CRM, project execution, weekly planning, habits, journal, training, reading and 12-week cycles.
- 61–65 and 77: student OS, semester, courses, assignments, exams and study workflows.
- 66–74: mobile finance/tasks, calendar and content pipeline.
- 75–83: distinct material/theme references.
- 84–93: Second Brain 6.0, connected knowledge, capture, review, habit matrix and system maintenance.

The reference inventory remains the acceptance baseline. No reference is marked visually matched merely because a related feature exists.

## Confirmed source-level building blocks

| Area | Source evidence | Initial assessment |
|---|---|---|
| App shell and persistence orchestration | `src/app/App.tsx` | Existing central app state and workspace composition; large component needs a careful state/contract map before refactoring. |
| Cloud account and sync boundary | `src/app/CloudApp.tsx` | Existing Supabase auth/cloud workspace boundary; preserve unchanged while redesigning presentation. |
| Home command desk | `src/app/HomeDashboard.tsx` | Existing dashboard uses live tasks, projects, goals, habits, notes and areas; verify each card/action and responsive composition. |
| Second Brain | `src/app/SecondBrainWorkspace.tsx` | Existing notes/resources capture and PARA-like spaces; inspect record relationships, archive/backlinks, views and capture-type coverage. |
| Finance budgets | `src/app/FinanceBudgets.tsx`, `src/app/FinanceDonut.tsx` | Existing transaction-derived budget and chart components; do not mistake these for a complete finance suite. |
| Student workspace | `src/app/StudentOS.tsx` | Existing course, assessment, notes and study-session workflows; verify calendar/revision/gradebook coverage. |
| Life and reference systems | `src/app/ReferenceSystems.tsx` | Existing multi-tab life, routines, journal, reading, creator and cycle systems; inspect for duplicate stores and integration with canonical app records. |
| Project execution | `src/app/ProjectBoard.tsx` and project-space components | Existing board and project detail surface; mobile overflow and keyboard/touch alternatives remain explicit QA gates. |

## Dependency and tool inventory from package.json

Already present in the project:
- Radix UI primitives via `radix-ui` and individual `@radix-ui/react-*` packages.
- Tailwind CSS and its Vite plugin.
- Lucide React icons.
- Motion.
- Floating UI.
- cmdk.
- Sonner.
- Embla Carousel React.
- dnd-kit core, sortable and utilities.
- Recharts.
- Storybook.
- axe-core and axe Playwright integration.
- Playwright and Playwright Test.
- shadcn CLI.

Not equivalent to an installed npm dependency:
- `nextlevelbuilder/ui-ux-pro-max-skill`: agent skill; install/use as a skill after confirming the supported skill installer and repository-local conventions.
- `penpot/penpot`: a separate design application/platform, not a frontend package. Use as a design reference/workflow only if a local or hosted Penpot instance is intentionally available.
- `magicuidesign/magicui`: component source library; selectively adopt components that fit the existing stack rather than adding a redundant runtime dependency.

The four inspiration sites are reference sources, not packages: Motionsites, Kinetics, Land-book and 60fps. Their patterns should inform interaction/motion and composition; they do not replace the 93 supplied references.

## Risks and next implementation gates

1. **Canonical data ownership — confirmed separation:** `ReferenceSystems.tsx` owns `forma.v3.reference-systems` and persists its own `Data` object (contacts, journal, life scores, books, content, accounts, account entries, subscriptions, debts, investments, workouts, routines and visions). `App.tsx` separately owns `forma.v3.money` for its main finance records and only reads the reference-systems `content` array for the publishing schedule. This confirms at least two finance-related stores and a partial event-based bridge. Treat them as distinct persisted sources, not as one canonical ledger. Cloud inclusion is now confirmed: `CloudApp.tsx` lists `forma.v3.reference-systems` in `STORAGE_KEYS`, `readLocal()` serializes it into the workspace payload, and `applyPayload()` restores it from cloud snapshots. This confirms snapshot backup/sync coverage, but not record-level reconciliation, transaction semantics, or parity with the main `forma.v3.money` store. Do not merge, delete, or silently shadow either store.
2. **Large app shell:** map state setters, storage keys, cloud snapshot fields, callbacks and page navigation before extracting or replacing components.
3. **Second Brain completeness:** existing note/resource capture is not proof of all capture types, backlinks, knowledge graph, archive metadata, saved views or memory resurfacing.
4. **Finance completeness and split ownership:** the main Finance workspace has its own `forma.v3.money` store and budgets, while `ReferenceSystems.tsx` has a separate accounts/entries/subscriptions/debts/investments ledger in `forma.v3.reference-systems`. The second store calculates account balances from opening balances and account entries, including transfer-in entries. Finance must be audited as a combined user-facing capability without collapsing the data models until cloud persistence and compatibility are mapped. Budgets and a donut are not proof of complete reporting/trends.
5. **Student completeness:** course/session/assessment source exists; verify timetable, exam planning, revision queue, gradebook and assignment-to-task relationships.
6. **Responsive regression:** previous Playwright diagnostics found a 422px document width at a 390px viewport in the Finance Donut Storybook test. The story layout was changed from centered to fullscreen in commit `48c32eb`; this change still requires a fresh successful CI/browser run. Do not treat the fix as verified yet.
7. **Visual fidelity:** nine material themes and all workspace compositions require screenshot comparison at desktop and mobile. Theme names/tokens alone do not establish reference fidelity.
8. **Accessibility and motion:** run keyboard, focus, reduced-motion, axe and touch checks on real workspace flows, not only isolated stories.

## Acceptance status

- [x] 93-reference feature families retained in the master plan.
- [x] Existing dependency inventory checked from `package.json`.
- [x] Existing source-level workspace building blocks identified.
- [ ] Full component/state/storage/cloud contract map.
- [x] Confirmed `forma.v3.reference-systems` is included in `CloudApp.tsx` cloud snapshot serialization and restoration; separate finance ownership remains.
- [ ] Per-reference current status and evidence mapping.
- [ ] All feature gaps implemented with canonical records and persistence.
- [ ] Desktop and mobile visual comparison for all applicable workspaces/themes.
- [ ] Full unit, typecheck, production build, Storybook and Playwright verification (core checks and current visual suite passed in run `47322336150`; workflow cancellation caveat and broader coverage remain).
- [ ] Accessibility, keyboard, reduced-motion and touch verification.
- [ ] Staging smoke test.
- [ ] 100% verified coverage sign-off.

## Safety boundary

All changes stay on `forma-motion-layer`. Do not modify production branches, deploy production, alter Supabase schema/data/auth, or rewrite persisted record formats as part of this work.

## Latest automated verification evidence

GitHub Actions run `47322336150` (FORMA quality checks, 2026-12-04) reported:
- TypeScript check: passed.
- Unit tests: passed.
- Browser smoke and accessibility tests: passed.
- Production build: passed.
- Storybook/component workbench build: passed.
- Workspace visual Playwright suite: all three tests reported passed, including nine-theme Home coverage and 390px mobile overflow checks for Home, project board and Finance; Second Brain overview and knowledge graph also rendered successfully.
- Workflow caveat: GitHub marked the visual-test step as cancelled after Playwright printed `3 passed`; artifact upload subsequently completed. Therefore this run is strong test evidence, but the overall workflow is not recorded as an unqualified successful completion.

The mobile project-board/Finance overflow fix is now supported by the latest passing Playwright assertions. Continue broader device and real-workspace checks; this isolated visual suite does not establish full responsive acceptance for every page or theme.

### Money Systems integrity correction (preview branch)
- `ReferenceSystems.tsx` previously accepted a `Transfer out` entry with no destination account. That deducted money from the source account without crediting another account. The handler now rejects missing/self destinations and the destination selector is required.
- Removing an account previously deleted its linked account entries immediately. The action now confirms the account name and number of linked entries before deleting them, making the data-loss consequence explicit.
- Change committed on `forma-motion-layer` as `6c7482794b40b089da9fe0a41b5d979b5366a79`; CI run `47322785637` later completed successfully; see the current verification note below. Its exact checked-out commit is not confirmed here.

### Money Systems integrity follow-up (preview branch)
- The account-removal action now identifies transfer counterpart rows using the transfer-out row ID and the transfer-in `transferId`, then removes both sides together after an explicit count-bearing confirmation. This prevents a deleted destination account from leaving a one-sided transfer debit in another account's balance.
- The change is committed as `65f77280d7cb920694a5d066c252d530cdf6fde6` on `forma-motion-layer`.
- CI run `47322785637` later completed successfully; see the current verification note below. Its exact checked-out commit is not confirmed here.

### Current verification and Second Brain archive correction (2026-12-04)
- Workflow run `47322785637` has now completed successfully. Its recorded steps passed dependency installation and production dependency audit, Playwright browser installation, TypeScript, unit tests, browser smoke/accessibility checks, production build, Storybook build, workspace visual checks and screenshot artifact upload. Visual QA artifact `forma-workspace-visual-qa` is available.
- The successful run predates the two latest Second Brain archive commits; it must not be treated as verification of those commits. The latest archive changes still require a fresh typecheck, test and visual run.
- Second Brain notes now retain an optional `archivedFromSpace` when moved into Archive. Restoring a note returns it to its previous PARA space (falling back to Inbox for older archived notes) and clears the origin field. Existing stored notes remain compatible because the field is optional. Changes are committed as `46e989df434f8d5b24993f5451f5af866ea4024f` and `8609c5ada16634d6c47ef2c175936fa2815a91bd` on `forma-motion-layer`.

### Additional implementation work — Second Brain and Focus Room
- Second Brain notes now retain an optional `archivedFromSpace`. Moving a note to Archive records its previous PARA space; restoring it returns it there, with Inbox as a backwards-compatible fallback for older records. This was factored into `src/lib/note-archive.ts` and covered by four Vitest cases in `src/lib/note-archive.test.ts`.
- Focus Room now persists duration, remaining time, running/paused state, start time and intention in `forma.v3.focus-timer`. A running session stores a deadline so time continues to elapse correctly while the page is closed; an expired session is completed on reopening. The key is included in the existing CloudApp snapshot key list and legacy-local preservation list; no Supabase schema or backend change was made.
- Focus timer deadline recovery has three unit cases in `src/lib/focus-timer.test.ts`.
- These latest changes are committed on `forma-motion-layer` through `62c002b4be2bc53868f1e810ac12b5dd1c217377`. They have not yet been run through CI; do not mark these new cases verified until a workflow run against the current branch head completes.

### Visual QA review and test reliability correction
- Downloaded and inspected the `forma-workspace-visual-qa` artifact from successful run `47322785637`. The artifact confirms screenshots were captured for nine Home themes, mobile Home, Second Brain overview/graph, project board desktop/mobile, and Finance Donut mobile.
- The previous visual test took full-page screenshots immediately after waiting for the root workspace selector. Since FORMA uses IntersectionObserver scroll reveals and entrance animations, off-screen sections could still be in their pending/faded state in the captured full-page image. `e2e/storybook-visual.spec.ts` now scrolls through the complete page, waits for fonts and finite animations, then returns to the top before screenshots. This improves the reliability of future visual evidence.
- The latest changes to the motion layer, persistent Focus Room timer, archive provenance/date handling, and Student OS metadata are newer than the successful workflow's checked-out SHA `6c7482794b40b089da9fe0a41b5d979b5366a79`. A fresh run against the current branch head remains required; the earlier green run is not being used to certify these changes.

### Latest preview-branch changes after the last green CI run
- `src/styles/motion.css`: removed the final override layer that had explicitly neutralised card lift, hero artwork, shimmer, nav feedback and the richer page entrance. Replaced it with a restrained motion pass: spring-like transitions, subtle surface elevation, responsive hover-only lift, hero artwork restored, and reduced-motion handling retained.
- `src/app/FocusRoom.tsx` + `src/lib/focus-timer.ts`: active focus timer now recovers from a persisted deadline after reload; pause, reset, finish and preset changes are written into the workspace snapshot. Expired sessions are completed when the app reopens. Recovery math is covered by unit tests.
- `src/app/CloudApp.tsx`: the new timer key is included in both the workspace snapshot allowlist and legacy-local preservation list. Existing backend/schema remains unchanged.
- `src/app/SecondBrainWorkspace.tsx` + `src/lib/note-archive.ts`: archive now preserves the original PARA space and archive date; restore returns to the original space and clears archive metadata. Legacy archived notes without provenance return to Inbox. Four unit tests cover the transitions.
- `e2e/storybook-visual.spec.ts`: visual screenshots now wait for font readiness, scroll through the full workspace to trigger reveal observers, and wait for finite animations before capture.
- These latest changes are committed only to `forma-motion-layer`. The most recent green workflow remains tied to SHA `6c7482794b40b089da9fe0a41b5d979b5366a79`; a current-head CI run is still required before these changes can be marked verified.

### Finance transfer-pair correction (latest)
- A deeper source review found the prior transfer-removal follow-up still missed one direction: deleting the destination account could leave its source-side transfer debit behind. The cleanup is now extracted into `src/lib/account-transfer.ts`; it collects the selected account's ledger row IDs and their transfer references, then removes both linked sides. The account-removal confirmation reports the full removal count.
- Three Vitest cases cover deleting the source, deleting the destination, and preserving unrelated accounts/entries. This corrects the earlier audit note's overstatement; the previous inline predicate was not fully symmetric.
- Commit sequence on `forma-motion-layer`: `af73ca4be5c960fd1781daf1bf2ca27dcb8eebae`, `0b72b0267f4f8a84483b5d88ba7e360b87b28923`, `c0e4389fe3f6575a9df605d60309b8cbb5d2318d`, `1ad7c4bd90247b2306706a49646eb4732504ecca`. These tests still require a current-head CI run.

### Quick Capture record identity correction
- Quick Capture now persists `Highlight` as a distinct optional note kind rather than silently converting it into an indistinguishable generic note. Second Brain shows the distinction in list previews, detail headers and archive labels. Existing notes remain compatible because the field is optional.
- Quick-captured projects now retain the selected life area and start with an explicit next-action prompt. The change remains on `forma-motion-layer`; current-head CI is still pending.

### CI handoff checkpoint
- All current preview changes are committed. Earlier queued quality-check runs were cancelled before any job started while the branch was receiving rapid sequential commits. A fresh run must be allowed to complete without further commits; no test pass is claimed for the current branch head until that happens.

### Destructive-action safety pass
- Second Brain note deletion now asks for confirmation and explains that backlinks will be removed.
- Workroom project removal now asks for confirmation and explains that linked notes are retained but disconnected.
- Student assessment removal now explains that its linked planner task and exam-preparation items will also be removed. The legacy StudentOS course deletion confirms the number of linked academic records before cascading removal.
- These are explicit confirmations, not undo. Existing task deletion already has an undo affordance.

### Second Brain archive navigation correction
- Active `All notes` no longer mixes archived notes into the working library; Archive remains the dedicated place for archived notes and resources. Sidebar counts now include both archived/active resource records as appropriate, and the Archive empty state checks both notes and resources before appearing.

### Wheel of Life assessment history
- The Life wheel previously updated only the current six-area score map despite promising a review history. It now has an explicit Save assessment action, stores dated immutable snapshots in the existing `forma.v3.reference-systems` record, avoids identical same-day duplicates, and displays the six most recent assessments with their recorded-area count and average.
- Existing users migrate safely through the existing `...empty` read merge; `lifeScoreHistory` defaults to an empty array. Three Vitest cases cover snapshot creation, same-day deduplication and invalid/empty values.

### Money Systems visibility
- The Money Systems workspace now calculates a clearly labelled recorded net position from manual account balances plus recorded investment cost minus listed debts. The UI explicitly warns that investment amounts are recorded cost, not live market valuations, and values are manual rather than bank-connected.

### Finance-to-Money-Systems navigation
- The Finance workspace now links directly to the Accounts & Obligations section inside Life & Work, and the Creator shortcut opens Creator Studio directly. The normal Life & Work sidebar entry still opens its overview. This improves discovery without merging or rewriting the two existing finance stores; the data ownership split remains explicitly preserved until a safe, record-by-record migration can be proven.

### Travel, countdown and 12-week cycle corrections
- 12-week plans now track individual completed weeks rather than treating progress as a single sequential counter. Existing records with only `completedWeeks` remain compatible by interpreting that number as the first N weeks completed. A pure helper and four unit cases cover individual toggles, unchecking, legacy conversion and invalid week values.
- Trip date ranges now prevent an end date before the start date, expired countdowns are labelled as passed rather than showing zero time remaining, and destructive removal of trips, cycles and countdowns asks for confirmation.

### Reading Room spaced-repetition workflow
- Books now support a review loop: Again schedules the next review for one day, Good starts at two days and then expands by 1.8×, and Easy starts at four days and expands by 2.5×. Intervals cap at 180 days. The next due date and last-reviewed date are stored on each book; legacy records remain compatible through optional fields. Four Vitest cases cover interval selection and calendar-day calculation.

### Final visual and learning workflow follow-ups
- Project Board's Open Project Space action now uses theme-aware accent and surface tokens, with clearer text size, hover feedback and keyboard focus styling; this removes the washed-out fixed pale-green button visible in the prior dark-theme mobile screenshot.
- Reading Room spaced-repetition controls now expose descriptive accessible names for Again, Good and Easy choices.
- The last fully green quality run `47328815214` checked out SHA `e0c7898c31ccf7eee6bff60890b9ed618ff3cd66`. The Project Board contrast and spaced-repetition work were committed after that run and still need current-head CI verification.

### Student timetable integrity
- The Student OS timetable now rejects malformed time values, end times at or before start times, and overlapping classes on the same weekday. Adjacent classes and the same time on different weekdays remain valid. A pure validator and five Vitest cases cover these boundaries. Existing timetable records are read unchanged; the validation applies to new entries.
- The timetable validator's clock parser accepts only two-digit 24-hour clock values and is covered by malformed-time tests; invalid clock values are rejected before conflict checks.
- The same conflict guard is wired into the active Student page's timetable form (which uses weekday names), not only the separate StudentOS component. It blocks invalid or overlapping class entries before changing the existing `forma.classes` state; no timetable records are migrated or rewritten.
