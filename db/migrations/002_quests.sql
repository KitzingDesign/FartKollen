-- Quest catalog (global, read-only to clients) and per-user completions.
-- A user_quests row is only ever inserted once a quest is completed —
-- there's no separate "in progress" tracking row; the frontend derives
-- "not yet completed" by absence of a row for that quest.

create table if not exists quest_definitions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  description text,
  type text not null, -- 'single_run' | 'weekly' | 'cumulative'
  criteria jsonb not null,
  xp_reward integer not null default 0,
  active boolean not null default true
);

alter table quest_definitions enable row level security;

create policy "quest_definitions_select_active" on quest_definitions
  for select using (active = true);

create table if not exists user_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quest_id uuid not null references quest_definitions(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, quest_id)
);

alter table user_quests enable row level security;

create policy "user_quests_select_own" on user_quests
  for select using (auth.uid() = user_id);

insert into quest_definitions (code, title, description, type, criteria, xp_reward) values
  ('sub_25_5k', 'Speedster', 'Run 5K in under 25 minutes', 'single_run', '{"kind":"single_run","minDistanceM":5000,"maxMovingTimeS":1500}', 50),
  ('ten_k_finisher', '10K Finisher', 'Complete a 10K run', 'single_run', '{"kind":"single_run","minDistanceM":10000}', 40),
  ('three_runs_week', 'Consistency', 'Run 3 times in a single week', 'weekly', '{"kind":"weekly","minRuns":3}', 60),
  ('twenty_km_week', 'Big Week', 'Run 20km in a single week', 'weekly', '{"kind":"weekly","minDistanceM":20000}', 60),
  ('cumulative_50k', '50K Club', 'Run 50km total', 'cumulative', '{"kind":"cumulative","minDistanceM":50000}', 30),
  ('cumulative_100k', '100K Club', 'Run 100km total', 'cumulative', '{"kind":"cumulative","minDistanceM":100000}', 60),
  ('cumulative_250k', '250K Club', 'Run 250km total', 'cumulative', '{"kind":"cumulative","minDistanceM":250000}', 150)
on conflict (code) do nothing;
