# Phase 3 — Retrieval, Search & Output Engine

## Retrieval-to-execution flow

```mermaid
flowchart LR
  A[Capture / Inbox] --> B[PARA Knowledge Vault]
  B --> C[Local Retrieval Index]
  C --> D[Hybrid Search + Facets]
  D --> E[Contextual Intelligence Tray]
  E --> F[Output Studio]
  G[Reusable Blocks] --> F
  F --> H[Draft / Publish]
  H --> I[Source Lineage]
  I --> B
  H --> J[Markdown / PDF / Clipboard]
  B --> K[Vault Telemetry]
  H --> K
```

## Runtime responsibilities

### Search and retrieval

- Build a memoized in-memory index from note title, executive thesis, key signals, source attribution, tags, topic, area, and body.
- Score exact title matches above thesis matches, metadata matches, and body matches.
- Apply PARA, distillation, date, topic, and project facets before rendering the result set.
- Return the first matching paragraph as the contextual preview.
- Expand common business and learning concepts (for example retention → churn / loyalty / renewal; pricing → willingness-to-pay / monetization) and add a small relevance boost for connected notes.
- Keep the search path local and avoid a network request for ordinary retrieval.

The current conceptual-recall layer is deterministic concept expansion plus the Vault's note-link graph. It is not an embedding/vector model. A future embedding provider can be added behind the same retrieval interface once Knightfall has its isolated vector store and credentials; the shared Forma database is intentionally not modified for this phase.

### Output Studio

- Drafts are records in forma.v3.outputs.
- Reusable intermediate packets are records in forma.v3.output-blocks.
- Both keys are part of the existing CloudApp private workspace snapshot and legacy-local preservation lists.
- Each output stores type, domain, optional project, draft text, status, timestamps, and source note IDs.
- Inserting a note records its ID immediately in the output's sourceIds; inserting a saved resource writes a source link into the draft.
- Publishing changes every cited note's distillation level to Applied and appends the deliverable to its Used In section.
- Export paths: Markdown file download, browser print-to-PDF with executive typography, and clipboard text with Markdown syntax removed.

### Telemetry definitions

- Consumption-to-creation: notes captured and outputs published over rolling 30- and 90-day windows.
- Vault utilization: distinct active notes referenced by a published/draft output or linked to another note, divided by active PARA notes.
- Output velocity: monthly published output counts stacked by selected output domain (project or area).
- Forgotten high-signal: top three synthesized/applied notes in Resources or Areas with no open recorded for 60+ days.

### Guardrails

- No schema, bucket, policy, or destructive operation was applied to the shared Forma Supabase project.
- Output and packet data follow the existing authenticated private-workspace sync path.
- A zero-result query can create both a research note and a high-priority research task.
- Ctrl/Cmd + P opens the Output Studio from within the Second Brain workspace.
