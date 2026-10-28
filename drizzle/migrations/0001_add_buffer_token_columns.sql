ALTER TABLE public.buffer_connections ADD COLUMN expires_at timestamptz;
ALTER TABLE public.buffer_connections ADD COLUMN organization_id text;
ALTER TABLE public.buffer_oauth_states ADD COLUMN code_verifier text not null default '';