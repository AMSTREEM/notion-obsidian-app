# Founder OS v1.0 — Knightfall Gap Audit

**Audit date:** 2026-12-07  
**Repository:** `AMSTREEM/notion-obsidian-app`  
**Branch:** `knightfall-rebuild`  
**Staging:** https://forma-rebuild-staging.onrender.com  
**Production:** deliberately untouched

## Executive finding

Keep the existing Knightfall application. Authentication, account workspaces, the current app shell, the three operating-system modules, and substantial feature work already exist. A rebuild would discard working infrastructure without solving the actual gaps.

The current application uses a browser-local workspace model synchronized to one authenticated `workspace_state.payload` JSONB snapshot. This is unified at the workspace level, but it does not provide relational foreign-key enforcement for every app record.

The live Supabase project also contains a 90-table relational model. It is not a disconnected set of silos: `forma_records` is a shared record root, `forma_record_links` supports cross-record relationships, and domain tables have workspace-scoped foreign keys to records, courses, tasks, assessments, contacts, and related entities. All 90 public tables reported RLS enabled.

The application is not yet using that relational model as its primary data source. Live counts showed four `forma_records` (one note and three tasks), zero `forma_record_links`, zero relational courses, zero assessments, zero spaced-repetition items, and zero relational inbox items. The active workspace JSONB snapshot held two courses, three tasks, one note, and one study record. This is a dual-model situation, not proof that the data is irretrievably siloed.

**Data decision:** do not replace the JSONB snapshot or run destructive migrations. Preserve it as the compatibility source while a typed record layer and tested migration/dual-write adapter are introduced. Before changing relational DDL, reconcile the 90 live tables with the three migration files currently present in the repository; the repository does not yet fully describe the live schema.

## Milestone gap matrix

### Milestone 1 — Unified Data Layer + Phase 1 Capture

| Feature | Status | Evidence / action |
|---|---|---|
| Authentication and account workspaces | **Keep** | Supabase Auth and owner-scoped workspace access are in place. |
| Workspace persistence and conflict handling | **Keep** | Versioned JSONB snapshots, pending-sync recovery, local backups, and three-way merge exist. |
| Universal capture | **Keep / Upgrade** | Ctrl/Cmd+K capture supports text, URL, file, and voice; add metadata enrichment and more reliable attachment sync. |
| URL duplicate warning | **Keep** | Existing URL deduplication is present. |
| Five telemetry views | **Keep** | Four top metrics plus a separate 24-hour activity strip cover the five requested measures. |
| Split-pane triage | **Keep / Upgrade** | Queue and inspector exist; improve keyboard routing and density. |
| File persistence | **Upgrade** | Attachment blobs are stored in browser IndexedDB; synced metadata explicitly warns that the media itself remains on the capture device. |
| URL metadata / OCR | **Build New** | Current UI explicitly states that page metadata is not fetched and OCR/PDF extraction requires a document service. |
| Recall/private-data cloud persistence | **Upgrade** | First closure commit adds recall cards and encrypted LifeOS private records to the account workspace sync, with migration from older account-scoped browser keys. |

### Milestone 2 — PARA Vault + Retrieval & Output

| Feature | Status | Evidence / action |
|---|---|---|
| PARA organization | **Keep** | Projects, Areas, Resources, and Archives are present. |
| Progressive distillation | **Keep** | Raw, Highlighted, Synthesized, and Applied stages exist. |
| Executive note editor | **Keep** | Thesis, key signals, source material, parent links, and academic metadata exist. |
| Knowledge graph | **Keep / Upgrade** | List, grid, graph, orphan filtering, linked-node highlighting, comparison state, and backlink counts exist; improve backlink context and durable graph links. |
| Precision retrieval | **Upgrade** | Current retrieval is local keyword/token expansion and related-note scoring, not a true semantic vector search. The sub-100ms target is not measured. |
| Output studio | **Keep** | Draft templates, reusable blocks, source citations, Markdown/PDF export, publish status, and Used In lineage exist. |
| Utilization telemetry | **Keep / Upgrade** | Consumption, utilization, domain velocity, and forgotten-note views exist; validate lineage against durable record IDs. |

### Milestone 3 — LifeOS

| Feature | Status | Evidence / action |
|---|---|---|
| Six life pillars | **Keep** | Venture, Capital, Health, Academics, Network, and Mindset are represented. |
| Daily command center | **Keep / Upgrade** | Priority queue, non-negotiable, alignment prompts, daily logs, and evening audit exist; tighten rollover and monthly reset workflows. |
| Pillar and execution telemetry | **Keep** | Radar, 30-day work, and energy-related charts exist. |
| CRM, capital ledger, decision journal | **Keep** | These modules exist inside the encrypted Private Vault. |
| Private record portability | **Upgrade** | The encrypted local vault is now included in authenticated workspace sync; PIN encryption remains client-side. |
| Legacy gamification | **Upgrade** | Personal challenge check-ins and day-streak presentation conflict with the zero-gamification standard; remove the visible UI while preserving legacy stored records. |
| Visual language | **Upgrade** | Current default styling still uses the Mustafar/ember palette and decorative gradients/shadows. Move the default toward neutral graphite/slate, hairline borders, restrained semantic color, and tabular numerals. |
| Monthly strategic reset | **Build New** | No dedicated monthly reset workflow was found in the LifeOS navigation. |

### Milestone 4 — StudentOS

| Feature | Status | Evidence / action |
|---|---|---|
| Courses and assessments | **Keep** | Course, assignment, grade, and task flows already exist and connect to the shared workspace arrays. |
| Academic notes | **Keep** | Notes live in the existing Knowledge Vault and carry course/week/mastery/review metadata. |
| Recall sprint | **Keep / Upgrade** | Prompt-first review and 1/3/7/14/30-day intervals exist; recall persistence is now being moved into workspace sync. |
| Grade what-if | **Keep** | Final-exam target calculation exists. |
| Course command workspace | **Upgrade** | Strengthen the three-panel layout, syllabus details, office-hour metadata, and deadline countdowns. |
| Durable spaced repetition | **Build New** | The relational spaced-repetition tables exist but currently have no records; connect them through the unified data adapter rather than creating another independent store. |
| Offline revision | **Upgrade** | The service worker caches the application shell and static assets; that is not yet a guaranteed full offline content cache for all notes and attachments. |

## Global design audit

- **Keep:** current component system, responsive layouts, data-rich workspaces, and existing route/navigation structure.
- **Upgrade:** replace decorative glow/gradient treatments with flat graphite or slate surfaces, 1px rules, restrained semantic color, and aligned tabular metrics.
- **Upgrade:** remove visible challenge/streak mechanics. Historical records remain stored for compatibility; no user data is deleted by the UI cleanup.
- **Upgrade:** simplify duplicate navigation and nested rails only where they obscure the primary task; do not remove useful module access without replacement.

## Execution order

1. **Milestone 1:** stabilize account-scoped persistence and typed shared record references; document the JSONB-to-relational reconciliation; improve capture metadata, attachments, and triage controls.
2. **Milestone 2:** improve backlinks and graph lineage, then add true hybrid semantic retrieval without replacing current exact-match search.
3. **Milestone 3:** finish private-data portability, remove legacy gamification, align the visual system, and add the monthly strategic reset.
4. **Milestone 4:** make spaced repetition durable, complete the course command workspace, and strengthen offline revision.

## Safety / migration guardrails

- Keep production service and shared production data untouched during staging work.
- Do not drop, truncate, rename, or rewrite live tables as part of this audit.
- Preserve the current JSONB snapshot and browser backups until record parity is proven.
- Add relational writes behind a tested adapter with idempotent IDs, workspace scoping, conflict handling, and rollback-safe reads.
- Never sync decrypted LifeOS private records; only the PIN-encrypted envelope is included in the workspace payload.


## Closure update — 2026-12-07

The following follow-up fixes are now in the staging branch:

- Inbox promotion now marks the capture processed, preventing promoted items from remaining in the pending queue.
- Triage supports 1/2/3/4 routing shortcuts and arrow-key queue navigation.
- The visual QA assertions now target the current StudentOS course workspace instead of the retired legacy screen.
- The Founder OS neutral graphite executive token layer is imported after the legacy Knightfall theme layers.
- LifeOS now includes a monthly strategic reset view with encrypted point-in-time pillar/objective snapshots.
- Private Vault wording now accurately describes PIN-encrypted workspace sync; plaintext records remain decrypted only in the browser session.
- StudentOS course workspaces display an explicit countdown to the next upcoming deadline.

## Remaining external-service / architecture constraints

These are intentionally not represented as completed:

1. **Captured media cross-device sync:** image/PDF/audio blobs remain in browser IndexedDB. The note metadata syncs, but the actual file does not. The current connected toolset does not expose Supabase Storage bucket provisioning. Creating a bucket and per-user storage policies requires a deliberate Storage setup; it must not be simulated by embedding large binary files in the workspace JSONB snapshot.
2. **OCR and PDF extraction:** the UI supports local previews and text-file import, but image OCR and PDF text extraction need a client-side document engine or a configured document service.
3. **URL enrichment:** domain and reading-time estimates are available, but publication title, cover image, and article text are not fetched. A safe metadata proxy is needed to avoid browser CORS failures and arbitrary server-side URL fetching.
4. **Semantic retrieval:** current search is exact/token/metadata plus local concept expansion. True embedding-based semantic retrieval requires a configured embedding model and vector index. Exact search remains available without that dependency.
5. **Relational record adoption:** the active app uses one account-scoped JSONB workspace snapshot with cross-record IDs. The existing relational record/link schema is present but not yet the primary app write path. A staged, idempotent dual-write migration is still required before claiming relational FK enforcement.

No production service, production data, or destructive database migration was changed.
