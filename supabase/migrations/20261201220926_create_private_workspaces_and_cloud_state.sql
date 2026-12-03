create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My Workspace',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workspaces_id_owner_unique unique (id, owner_id)
);

create index workspaces_owner_id_idx on public.workspaces(owner_id);

create table public.workspace_state (
  workspace_id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  version integer not null default 1 check (version > 0),
  updated_at timestamptz not null default now(),
  constraint workspace_state_workspace_owner_fk
    foreign key (workspace_id, owner_id)
    references public.workspaces(id, owner_id) on delete cascade
);

alter table public.workspaces enable row level security;
alter table public.workspace_state enable row level security;

grant select, insert, update, delete on public.workspaces to authenticated;
grant select, insert, update, delete on public.workspace_state to authenticated;

create policy "Owners can read their workspaces"
  on public.workspaces for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Owners can create their workspaces"
  on public.workspaces for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Owners can update their workspaces"
  on public.workspaces for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Owners can delete their workspaces"
  on public.workspaces for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Owners can read their workspace state"
  on public.workspace_state for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Owners can create their workspace state"
  on public.workspace_state for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and w.owner_id = (select auth.uid())
    )
  );

create policy "Owners can update their workspace state"
  on public.workspace_state for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and w.owner_id = (select auth.uid())
    )
  );

create policy "Owners can delete their workspace state"
  on public.workspace_state for delete to authenticated
  using ((select auth.uid()) = owner_id);
