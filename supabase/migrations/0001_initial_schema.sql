create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Personal workspace',
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_settings (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  niche text,
  target_audience text,
  brand_voice text,
  default_language text not null default 'English',
  autopilot_enabled boolean not null default false,
  daily_publish_limit integer not null default 3 check (daily_publish_limit between 0 and 50),
  excluded_topics text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  platform text not null check (platform in ('instagram','youtube','facebook','x')),
  platform_account_id text,
  username text,
  display_name text,
  status text not null default 'disconnected' check (status in ('disconnected','connected','expired','error')),
  token_secret_ref text,
  token_expires_at timestamptz,
  scopes text[] not null default '{}',
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(workspace_id, platform, platform_account_id)
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  agent_name text not null,
  task text not null,
  status text not null default 'queued' check (status in ('queued','running','succeeded','failed','cancelled')),
  input jsonb not null default '{}',
  output jsonb,
  error text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.research_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  run_id uuid references public.agent_runs(id) on delete set null,
  title text not null,
  summary text,
  source_url text,
  source_name text,
  topic text,
  score numeric check (score is null or (score >= 0 and score <= 100)),
  evidence jsonb not null default '{}',
  status text not null default 'new' check (status in ('new','reviewed','used','archived')),
  researched_at timestamptz not null default now()
);

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  format text not null check (format in ('reel','short','carousel','image','text','thread')),
  title text not null,
  brief text,
  script text,
  caption text,
  hashtags text[] not null default '{}',
  status text not null default 'idea' check (status in ('idea','draft','in_production','ready','scheduled','publishing','published','failed','archived')),
  source_research_ids uuid[] not null default '{}',
  asset_path text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content_items(id) on delete cascade,
  social_account_id uuid not null references public.social_accounts(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued','publishing','published','failed','cancelled')),
  idempotency_key text not null unique,
  scheduled_for timestamptz,
  published_at timestamptz,
  platform_post_id text,
  permalink text,
  error text,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.metrics_snapshots (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publications(id) on delete cascade,
  impressions bigint,
  reach bigint,
  views bigint,
  likes bigint,
  comments bigint,
  shares bigint,
  saves bigint,
  clicks bigint,
  raw jsonb not null default '{}',
  captured_at timestamptz not null default now()
);

create index if not exists agent_runs_workspace_created_idx on public.agent_runs(workspace_id, created_at desc);
create index if not exists research_items_workspace_date_idx on public.research_items(workspace_id, researched_at desc);
create index if not exists content_items_workspace_status_idx on public.content_items(workspace_id, status);
create index if not exists publications_schedule_idx on public.publications(status, scheduled_for);

alter table public.workspaces enable row level security;
alter table public.workspace_settings enable row level security;
alter table public.social_accounts enable row level security;
alter table public.agent_runs enable row level security;
alter table public.research_items enable row level security;
alter table public.content_items enable row level security;
alter table public.publications enable row level security;
alter table public.metrics_snapshots enable row level security;

drop policy if exists "workspace owner access" on public.workspaces;
create policy "workspace owner access" on public.workspaces
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "workspace settings owner access" on public.workspace_settings;
create policy "workspace settings owner access" on public.workspace_settings
  for all using (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()))
  with check (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

drop policy if exists "workspace social accounts" on public.social_accounts;
create policy "workspace social accounts" on public.social_accounts
  for all using (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()))
  with check (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

drop policy if exists "workspace agent runs" on public.agent_runs;
create policy "workspace agent runs" on public.agent_runs
  for all using (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()))
  with check (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

drop policy if exists "workspace research items" on public.research_items;
create policy "workspace research items" on public.research_items
  for all using (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()))
  with check (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

drop policy if exists "workspace content items" on public.content_items;
create policy "workspace content items" on public.content_items
  for all using (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()))
  with check (exists(select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

drop policy if exists "workspace publications" on public.publications;
create policy "workspace publications" on public.publications
  for all using (exists(
    select 1 from public.content_items c join public.workspaces w on w.id = c.workspace_id
    where c.id = content_id and w.owner_id = auth.uid()
  )) with check (exists(
    select 1 from public.content_items c join public.workspaces w on w.id = c.workspace_id
    where c.id = content_id and w.owner_id = auth.uid()
  ));

drop policy if exists "workspace metrics" on public.metrics_snapshots;
create policy "workspace metrics" on public.metrics_snapshots
  for all using (exists(
    select 1 from public.publications p
    join public.content_items c on c.id = p.content_id
    join public.workspaces w on w.id = c.workspace_id
    where p.id = publication_id and w.owner_id = auth.uid()
  )) with check (exists(
    select 1 from public.publications p
    join public.content_items c on c.id = p.content_id
    join public.workspaces w on w.id = c.workspace_id
    where p.id = publication_id and w.owner_id = auth.uid()
  ));
