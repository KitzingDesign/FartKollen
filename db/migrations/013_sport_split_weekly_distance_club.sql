-- Weekly Consistency and Distance Club were left sport-agnostic (sport = null)
-- in 012, on the theory that they're "intentionally unified" categories. In
-- practice that means a rider who never runs still fills these ladders from
-- bike activity mixed with run activity, and vice versa, which reads as
-- broken once achievements are viewed through a single-sport lens (the
-- sidebar's Run/Bike toggle). Split them the same way Finisher/Speedster
-- already were: tag the existing rows 'run' and add bike-appropriate
-- 'ride' counterparts. Ride distance thresholds are scaled ~3x over the
-- run numbers (a ride covers more ground for comparable effort/duration),
-- matching the ratio used for Finisher/Speedster in 012. XP rewards are
-- kept identical to the corresponding run tier.
update quest_definitions set sport = 'run' where category in ('weekly_consistency', 'distance_club');

insert into quest_definitions (code, category, sub_category, tier_order, title, description, type, criteria, xp_reward, sport) values
  -- Weekly Consistency / Ride Frequency
  ('weekly_rides_2', 'weekly_consistency', 'Ride Frequency', 1, 'Getting Started', 'Ride 2x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":2}', 20, 'ride'),
  ('weekly_rides_3', 'weekly_consistency', 'Ride Frequency', 2, 'Consistency', 'Ride 3x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":3}', 60, 'ride'),
  ('weekly_rides_4', 'weekly_consistency', 'Ride Frequency', 3, 'Dedicated', 'Ride 4x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":4}', 80, 'ride'),
  ('weekly_rides_5', 'weekly_consistency', 'Ride Frequency', 4, 'Iron Will', 'Ride 5x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":5}', 100, 'ride'),
  ('weekly_rides_6', 'weekly_consistency', 'Ride Frequency', 5, 'Everyday Rider', 'Ride 6x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":6}', 130, 'ride'),
  ('weekly_rides_7', 'weekly_consistency', 'Ride Frequency', 6, 'No Days Off', 'Ride 7x this week', 'recurring_weekly', '{"kind":"weekly_runs","minRuns":7}', 160, 'ride'),

  -- Weekly Consistency / Weekly Ride Distance
  ('weekly_ride_distance_30', 'weekly_consistency', 'Weekly Ride Distance', 1, 'Starter Week', 'Ride 30km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":30}', 30, 'ride'),
  ('weekly_ride_distance_60', 'weekly_consistency', 'Weekly Ride Distance', 2, 'Big Week', 'Ride 60km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":60}', 60, 'ride'),
  ('weekly_ride_distance_100', 'weekly_consistency', 'Weekly Ride Distance', 3, 'Huge Week', 'Ride 100km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":100}', 110, 'ride'),
  ('weekly_ride_distance_150', 'weekly_consistency', 'Weekly Ride Distance', 4, 'Massive Week', 'Ride 150km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":150}', 170, 'ride'),
  ('weekly_ride_distance_225', 'weekly_consistency', 'Weekly Ride Distance', 5, 'Insane Week', 'Ride 225km this week', 'recurring_weekly', '{"kind":"weekly_distance","minDistanceKm":225}', 260, 'ride'),

  -- Distance Club / Lifetime Ride Total
  ('distance_club_ride_150', 'distance_club', 'Lifetime Total', 1, '150K Club', 'Ride 150km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":150}', 30, 'ride'),
  ('distance_club_ride_300', 'distance_club', 'Lifetime Total', 2, '300K Club', 'Ride 300km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":300}', 60, 'ride'),
  ('distance_club_ride_750', 'distance_club', 'Lifetime Total', 3, '750K Club', 'Ride 750km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":750}', 150, 'ride'),
  ('distance_club_ride_1500', 'distance_club', 'Lifetime Total', 4, '1,500K Club', 'Ride 1,500km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":1500}', 300, 'ride'),
  ('distance_club_ride_3000', 'distance_club', 'Lifetime Total', 5, '3,000K Club', 'Ride 3,000km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":3000}', 600, 'ride'),
  ('distance_club_ride_7500', 'distance_club', 'Lifetime Total', 6, '7,500K Club', 'Ride 7,500km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":7500}', 1500, 'ride'),
  ('distance_club_ride_15000', 'distance_club', 'Lifetime Total', 7, '15,000K Club', 'Ride 15,000km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":15000}', 3000, 'ride'),
  ('distance_club_ride_30000', 'distance_club', 'Lifetime Total', 8, '30,000K Club', 'Ride 30,000km total (lifetime)', 'permanent_cumulative', '{"kind":"cumulative_distance","minDistanceKm":30000}', 6000, 'ride')
on conflict (code) do nothing;
