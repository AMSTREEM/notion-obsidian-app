# KNIGHTFALL — Phase 1 Foundation & Isolation Audit

**Audit date:** 2026-12-07  
**Repository:** `AMSTREEM/notion-obsidian-app`  
**Branch:** `knightfall-rebuild`  
**Staging service:** `knightfall-rebuild` / `forma-rebuild-staging.onrender.com`  
**Production boundary:** production Render service and shared `forma` Supabase project must remain untouched.

## Executive result

The application foundation is reusable. The staging backend is not yet isolated, so a staging data wipe or new workspace bootstrap must not proceed.

## Verified repository facts

- React 19 + TypeScript + Vite single-page application.
- Authentication is initialized in `src/app/CloudApp.tsx` using the configured Supabase URL and public anon key.
- The application loads or creates one `public.workspaces` row per authenticated owner.
- Workspace snapshots are persisted in `public.workspace_state`, keyed by workspace ID.
- Local-first support includes browser storage, offline fallback, per-account local backups, queued sync and three-way conflict handling.
- Workspace writes use optimistic version checks and preserve local work when conflicts occur.
- Migrations define owner-linked foreign keys and authenticated owner-only RLS policies for the workspace tables.
- `.env.example` intentionally contains blank Supabase values and warns against using a service-role key in the browser.

## Verified deployment boundary

- Staging Render service: `srv-dc87sa7b9u1s73ft378g`.
- Staging branch: `knightfall-rebuild`.
- Staging uses the shared `forma` Supabase project at present; this is not a dedicated staging database.
- Production Render service is separate and must not be changed.
- The Supabase organization is **Personal OS**. The relevant existing project is **forma**. The other projects in that organization are separate and must not be modified.

## Safety decision

Do not truncate, delete, reset, or rewrite rows in the shared `forma` project to clean staging. The current workspace table design scopes rows to authenticated owners, but it does not by itself establish an environment boundary between staging and production. A reset against the shared tables could affect real user data.

No SQL mutation, data deletion, authentication change, Render environment update, or production change was performed during this audit.

## Required isolation decision

The cleanest boundary is a new Supabase project named `knightfall-staging` inside the **Personal OS** organization, in the same EU West region as the existing projects.

Important consequence: Supabase Auth users and sessions are project-specific. A new project preserves the existing authentication implementation in code, but it does **not** automatically transfer existing user accounts, passwords, or sessions. A staging user would need to register/sign in against the new staging project. Production authentication remains on the existing `forma` project.

Before creating the project, confirm that this separate staging sign-in is acceptable. Supabase may quote a nonzero project cost; any required cost confirmation must be handled before provisioning.

## Next steps after approval

1. Create `knightfall-staging` in Personal OS / EU West.
2. Wait until Supabase reports `ACTIVE_HEALTHY`.
3. Apply only the repository's reviewed workspace/auth migrations to the new staging project.
4. Verify RLS, table ownership and empty staging state.
5. Update only the staging Render service's `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
6. Deploy staging and verify registration, sign-in, workspace creation, save/reload, offline behaviour and conflict handling.
7. Only after those checks, clear any staging-only browser test state and begin the fresh Knightfall workspace.

## Explicitly out of scope

- No changes to the existing `forma` project or its data.
- No changes to `personal-os` or `amstreem-atlas-staging`.
- No changes to production Render services, production auth or production deployments.
- No deletion of repository history, code, branches or existing infrastructure.
