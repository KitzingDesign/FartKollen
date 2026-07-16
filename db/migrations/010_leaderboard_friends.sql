-- Public leaderboard view: exposes only non-sensitive columns from player_state
-- to every authenticated user. player_state itself stays locked to "select own
-- row only" (see 001_init.sql) — this view is owned by the migration runner,
-- so it reads the underlying table with the owner's privileges rather than the
-- querying user's, which is what lets it bypass that per-row restriction safely
-- (it never selects strava_connections or any other sensitive table).
create or replace view public.leaderboard as
select user_id, display_name, level, total_xp, total_distance_m, current_streak
from public.player_state;

grant select on public.leaderboard to authenticated;

create table if not exists friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint friendships_no_self check (requester_id <> addressee_id),
  constraint friendships_unique_pair unique (requester_id, addressee_id)
);

alter table friendships enable row level security;

create policy "friendships_select_participant" on friendships
  for select using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- All inserts/updates/deletes happen server-side via the service role
-- (api/friends/*), same pattern as every other mutating write in this app.
