-- Replaces the flat 7-quest catalog with a tiered ladder system: 4
-- categories, each split into sub-categories, each an ordered ladder of
-- tiers. Weekly Consistency tiers are re-earnable every week (tracked via
-- user_quests.period_start); everything else is earned once, ever
-- (sentinel period_start '1970-01-01').

drop table if exists user_quests;
drop table if exists quest_definitions;

create table quest_definitions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  category text not null, -- 'weekly_consistency' | 'distance_club' | 'finisher' | 'speedster'
  sub_category text not null,
  tier_order integer not null,
  title text not null,
  description text,
  type text not null, -- 'recurring_weekly' | 'permanent_cumulative' | 'one_time'
  criteria jsonb not null,
  xp_reward integer not null default 0,
  active boolean not null default true
);

alter table quest_definitions enable row level security;

create policy "quest_definitions_select_active" on quest_definitions
  for select using (active = true);

create table user_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quest_id uuid not null references quest_definitions(id) on delete cascade,
  period_start date not null default '1970-01-01',
  completed_at timestamptz not null default now(),
  unique (user_id, quest_id, period_start)
);

alter table user_quests enable row level security;

create policy "user_quests_select_own" on user_quests
  for select using (auth.uid() = user_id);

insert into quest_definitions (code, category, sub_category, tier_order, title, description, type, criteria, xp_reward) values
  -- Weekly Consistency / Run Frequency
  ('weekly_runs_2', 'weekly_consistency', 'Run Frequency', 1, 'Getting Started', 'Run 2x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":2}', 20),
  ('weekly_runs_3', 'weekly_consistency', 'Run Frequency', 2, 'Consistency', 'Run 3x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":3}', 60),
  ('weekly_runs_4', 'weekly_consistency', 'Run Frequency', 3, 'Dedicated', 'Run 4x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":4}', 80),
  ('weekly_runs_5', 'weekly_consistency', 'Run Frequency', 4, 'Iron Will', 'Run 5x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":5}', 100),
  ('weekly_runs_6', 'weekly_consistency', 'Run Frequency', 5, 'Everyday Runner', 'Run 6x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":6}', 130),
  ('weekly_runs_7', 'weekly_consistency', 'Run Frequency', 6, 'No Days Off', 'Run 7x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":7}', 160),

  -- Weekly Consistency / Weekly Distance
  ('weekly_distance_10', 'weekly_consistency', 'Weekly Distance', 1, 'Starter Week', 'Run 10km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":10}', 30),
  ('weekly_distance_20', 'weekly_consistency', 'Weekly Distance', 2, 'Big Week', 'Run 20km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":20}', 60),
  ('weekly_distance_35', 'weekly_consistency', 'Weekly Distance', 3, 'Huge Week', 'Run 35km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":35}', 110),
  ('weekly_distance_50', 'weekly_consistency', 'Weekly Distance', 4, 'Massive Week', 'Run 50km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":50}', 170),
  ('weekly_distance_75', 'weekly_consistency', 'Weekly Distance', 5, 'Insane Week', 'Run 75km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":75}', 260),

  -- Distance Club / Lifetime Total
  ('distance_club_50', 'distance_club', 'Lifetime Total', 1, '50K Club', 'Run 50km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":50}', 30),
  ('distance_club_100', 'distance_club', 'Lifetime Total', 2, '100K Club', 'Run 100km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":100}', 60),
  ('distance_club_250', 'distance_club', 'Lifetime Total', 3, '250K Club', 'Run 250km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":250}', 150),
  ('distance_club_500', 'distance_club', 'Lifetime Total', 4, '500K Club', 'Run 500km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":500}', 300),
  ('distance_club_1000', 'distance_club', 'Lifetime Total', 5, '1,000K Club', 'Run 1,000km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":1000}', 600),
  ('distance_club_2500', 'distance_club', 'Lifetime Total', 6, '2,500K Club', 'Run 2,500km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":2500}', 1500),
  ('distance_club_5000', 'distance_club', 'Lifetime Total', 7, '5,000K Club', 'Run 5,000km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":5000}', 3000),
  ('distance_club_10000', 'distance_club', 'Lifetime Total', 8, '10,000K Club', 'Run 10,000km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":10000}', 6000),

  -- Finisher / Single-Run Distance
  ('finisher_5k', 'finisher', 'Single-Run Distance', 1, '5K Finisher', 'Complete a 5K run', 'one_time', '{"kind":"finisher","minDistanceKm":5}', 20),
  ('finisher_10k', 'finisher', 'Single-Run Distance', 2, '10K Finisher', 'Complete a 10K run', 'one_time', '{"kind":"finisher","minDistanceKm":10}', 40),
  ('finisher_15k', 'finisher', 'Single-Run Distance', 3, '15K Finisher', 'Complete a 15K run', 'one_time', '{"kind":"finisher","minDistanceKm":15}', 60),
  ('finisher_half', 'finisher', 'Single-Run Distance', 4, 'Half Marathon Finisher', 'Complete a 21.1K run', 'one_time', '{"kind":"finisher","minDistanceKm":21.1}', 100),
  ('finisher_30k', 'finisher', 'Single-Run Distance', 5, '30K Finisher', 'Complete a 30K run', 'one_time', '{"kind":"finisher","minDistanceKm":30}', 140),
  ('finisher_marathon', 'finisher', 'Single-Run Distance', 6, 'Marathon Finisher', 'Complete a 42.2K run', 'one_time', '{"kind":"finisher","minDistanceKm":42.2}', 220),
  ('finisher_50k_ultra', 'finisher', 'Single-Run Distance', 7, '50K Ultra Finisher', 'Complete a 50K run', 'one_time', '{"kind":"finisher","minDistanceKm":50}', 350),

  -- Speedster / 5K Pace
  ('speedster_5k_bronze', 'speedster', '5K Pace', 1, 'Bronze', 'Run 5K under 30:00', 'one_time', '{"kind":"speedster","targetDistanceKm":5,"bandMaxDistanceKm":5.75,"maxTimeS":1800}', 20),
  ('speedster_5k_silver', 'speedster', '5K Pace', 2, 'Silver', 'Run 5K under 25:00', 'one_time', '{"kind":"speedster","targetDistanceKm":5,"bandMaxDistanceKm":5.75,"maxTimeS":1500}', 50),
  ('speedster_5k_gold', 'speedster', '5K Pace', 3, 'Gold', 'Run 5K under 22:00', 'one_time', '{"kind":"speedster","targetDistanceKm":5,"bandMaxDistanceKm":5.75,"maxTimeS":1320}', 90),
  ('speedster_5k_elite', 'speedster', '5K Pace', 4, 'Elite', 'Run 5K under 20:00', 'one_time', '{"kind":"speedster","targetDistanceKm":5,"bandMaxDistanceKm":5.75,"maxTimeS":1200}', 140),
  ('speedster_5k_legendary', 'speedster', '5K Pace', 5, 'Legendary', 'Run 5K under 18:00', 'one_time', '{"kind":"speedster","targetDistanceKm":5,"bandMaxDistanceKm":5.75,"maxTimeS":1080}', 220),

  -- Speedster / 10K Pace
  ('speedster_10k_bronze', 'speedster', '10K Pace', 1, 'Bronze', 'Run 10K under 60:00', 'one_time', '{"kind":"speedster","targetDistanceKm":10,"bandMaxDistanceKm":11.5,"maxTimeS":3600}', 30),
  ('speedster_10k_silver', 'speedster', '10K Pace', 2, 'Silver', 'Run 10K under 50:00', 'one_time', '{"kind":"speedster","targetDistanceKm":10,"bandMaxDistanceKm":11.5,"maxTimeS":3000}', 70),
  ('speedster_10k_gold', 'speedster', '10K Pace', 3, 'Gold', 'Run 10K under 45:00', 'one_time', '{"kind":"speedster","targetDistanceKm":10,"bandMaxDistanceKm":11.5,"maxTimeS":2700}', 120),
  ('speedster_10k_elite', 'speedster', '10K Pace', 4, 'Elite', 'Run 10K under 40:00', 'one_time', '{"kind":"speedster","targetDistanceKm":10,"bandMaxDistanceKm":11.5,"maxTimeS":2400}', 190),

  -- Speedster / Half Marathon Pace
  ('speedster_half_bronze', 'speedster', 'Half Marathon Pace', 1, 'Bronze', 'Run Half Marathon under 2:15:00', 'one_time', '{"kind":"speedster","targetDistanceKm":21.1,"bandMaxDistanceKm":24.265,"maxTimeS":8100}', 60),
  ('speedster_half_silver', 'speedster', 'Half Marathon Pace', 2, 'Silver', 'Run Half Marathon under 2:00:00', 'one_time', '{"kind":"speedster","targetDistanceKm":21.1,"bandMaxDistanceKm":24.265,"maxTimeS":7200}', 110),
  ('speedster_half_gold', 'speedster', 'Half Marathon Pace', 3, 'Gold', 'Run Half Marathon under 1:45:00', 'one_time', '{"kind":"speedster","targetDistanceKm":21.1,"bandMaxDistanceKm":24.265,"maxTimeS":6300}', 180),

  -- Speedster / Marathon Pace
  ('speedster_marathon_bronze', 'speedster', 'Marathon Pace', 1, 'Bronze', 'Run Marathon under 5:00:00', 'one_time', '{"kind":"speedster","targetDistanceKm":42.2,"bandMaxDistanceKm":48.53,"maxTimeS":18000}', 100),
  ('speedster_marathon_silver', 'speedster', 'Marathon Pace', 2, 'Silver', 'Run Marathon under 4:30:00', 'one_time', '{"kind":"speedster","targetDistanceKm":42.2,"bandMaxDistanceKm":48.53,"maxTimeS":16200}', 180),
  ('speedster_marathon_gold', 'speedster', 'Marathon Pace', 3, 'Gold', 'Run Marathon under 4:00:00', 'one_time', '{"kind":"speedster","targetDistanceKm":42.2,"bandMaxDistanceKm":48.53,"maxTimeS":14400}', 300);
