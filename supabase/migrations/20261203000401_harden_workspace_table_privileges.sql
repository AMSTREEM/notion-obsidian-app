-- Keep workspace access limited to signed-in users; existing owner-only RLS policies remain in force.
REVOKE ALL PRIVILEGES ON TABLE public.workspaces, public.workspace_state FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.workspaces, public.workspace_state TO authenticated;
