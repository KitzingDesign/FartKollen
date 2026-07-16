-- Core schema: player_state, strava_connections, activities, xp_events.
-- All user-owned tables are RLS-protected: clients may only SELECT their own row;
-- writes happen server-side (Vercel functions) using the Supabase service role key.

create table if not exists player_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_xp integer not null default 0,
  level integer not null default 1,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_run_date date,
  total_distance_m numeric not null default 0,
  updated_at timestamptz not null default now()
);

alter table player_state enable row level security;

create policy "player_state_select_own" on player_state
  for select using (auth.uid() = user_id);

create table if not exists strava_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  strava_athlete_id bigint unique not null,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  scope text,
  connected_at timestamptz not null default now()
);

alter table strava_connections enable row level security;

create policy "strava_connections_select_own" on strava_connections
  for select using (auth.uid() = user_id);

create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  strava_activity_id bigint unique not null,
  type text,
  name text,
  distance_m numeric not null,
  moving_time_s integer not null,
  elapsed_time_s integer,
  avg_pace_s_per_km numeric,
  start_date timestamptz not null,
  raw_json jsonb,
  xp_awarded integer not null default 0,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table activities enable row level security;

create policy "activities_select_own" on activities
  for select using (auth.uid() = user_id);

create table if not exists xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id uuid references activities(id) on delete set null,
  amount integer not null,
  reason text,
  created_at timestamptz not null default now()
);

alter table xp_events enable row level security;

create policy "xp_events_select_own" on xp_events
  for select using (auth.uid() = user_id);

-- Auto-create a player_state row whenever someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.player_state (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
