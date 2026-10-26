CREATE TABLE public.content_maps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  idea text not null,
  audience text,
  region text,
  tree jsonb not null,
  research_source text not null default 'ai',
  created_at timestamptz not null default now()
);

CREATE TABLE public.saved_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  map_id uuid not null references public.content_maps(id) on delete cascade,
  node_id text not null,
  node_label text not null,
  platform text not null,
  content text not null,
  buffer_channel_id text,
  buffer_update_id text,
  status text not null default 'saved',
  created_at timestamptz not null default now()
);

CREATE TABLE public.buffer_connections (
  user_id uuid primary key,
  access_token text not null,
  refresh_token text,
  token_type text,
  channels jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

CREATE TABLE public.buffer_oauth_states (
  state text primary key,
  user_id uuid not null,
  created_at timestamptz not null default now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_maps TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_posts TO authenticated;
GRANT ALL ON public.content_maps TO service_role;
GRANT ALL ON public.saved_posts TO service_role;
GRANT ALL ON public.buffer_connections TO service_role;
GRANT ALL ON public.buffer_oauth_states TO service_role;

ALTER TABLE public.content_maps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buffer_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buffer_oauth_states ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own content maps"
  ON public.content_maps FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users manage own saved posts"
  ON public.saved_posts FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());