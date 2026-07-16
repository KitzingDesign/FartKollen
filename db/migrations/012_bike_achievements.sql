-- Finisher/Speedster tiers are literal single-activity distance/pace
-- thresholds, so they need their own bike-appropriate numbers rather than
-- reusing running criteria (a bike ride will never satisfy a "sub-25:00 5K"
-- requirement in a meaningful way). Weekly Consistency and Distance Club stay
-- sport-agnostic (sport left null) since those are the intentionally unified
-- categories. questEngine/useQuests use this column to route each activity's
-- sport to the matching ladder only.
alter table quest_definitions add column if not exists sport text;

update quest_definitions set sport = 'run' where category in ('finisher', 'speedster');

insert into quest_definitions (code, category, sub_category, tier_order, title, description, type, criteria, xp_reward, sport) values
  -- Finisher / Single-Ride Distance
  ('finisher_ride_20k', 'finisher', 'Single-Ride Distance', 1, 'First Ride', 'Complete a 20K ride', 'one_time', '{"kind":"finisher","minDistanceKm":20}', 20, 'ride'),
  ('finisher_ride_50k', 'finisher', 'Single-Ride Distance', 2, '50K Finisher', 'Complete a 50K ride', 'one_time', '{"kind":"finisher","minDistanceKm":50}', 40, 'ride'),
  ('finisher_ride_80k', 'finisher', 'Single-Ride Distance', 3, '80K Finisher', 'Complete an 80K ride', 'one_time', '{"kind":"finisher","minDistanceKm":80}', 60, 'ride'),
  ('finisher_ride_metric_century', 'finisher', 'Single-Ride Distance', 4, 'Metric Century', 'Complete a 100K ride', 'one_time', '{"kind":"finisher","minDistanceKm":100}', 100, 'ride'),
  ('finisher_ride_century', 'finisher', 'Single-Ride Distance', 5, 'Century Ride', 'Complete a 160K (100mi) ride', 'one_time', '{"kind":"finisher","minDistanceKm":160}', 140, 'ride'),
  ('finisher_ride_double_metric_century', 'finisher', 'Single-Ride Distance', 6, 'Double Metric Century', 'Complete a 200K ride', 'one_time', '{"kind":"finisher","minDistanceKm":200}', 220, 'ride'),
  ('finisher_ride_super_randonneur', 'finisher', 'Single-Ride Distance', 7, 'Super Randonneur', 'Complete a 300K ride', 'one_time', '{"kind":"finisher","minDistanceKm":300}', 350, 'ride'),

  -- Speedster / 20K Ride Pace
  ('speedster_ride_20k_bronze', 'speedster', '20K Ride Pace', 1, 'Bronze', 'Ride 20K under 45:00', 'one_time', '{"kind":"speedster","targetDistanceKm":20,"bandMaxDistanceKm":23,"maxTimeS":2700}', 20, 'ride'),
  ('speedster_ride_20k_silver', 'speedster', '20K Ride Pace', 2, 'Silver', 'Ride 20K under 40:00', 'one_time', '{"kind":"speedster","targetDistanceKm":20,"bandMaxDistanceKm":23,"maxTimeS":2400}', 50, 'ride'),
  ('speedster_ride_20k_gold', 'speedster', '20K Ride Pace', 3, 'Gold', 'Ride 20K under 35:00', 'one_time', '{"kind":"speedster","targetDistanceKm":20,"bandMaxDistanceKm":23,"maxTimeS":2100}', 90, 'ride'),
  ('speedster_ride_20k_elite', 'speedster', '20K Ride Pace', 4, 'Elite', 'Ride 20K under 30:00', 'one_time', '{"kind":"speedster","targetDistanceKm":20,"bandMaxDistanceKm":23,"maxTimeS":1800}', 140, 'ride'),

  -- Speedster / 50K Ride Pace
  ('speedster_ride_50k_bronze', 'speedster', '50K Ride Pace', 1, 'Bronze', 'Ride 50K under 2:00:00', 'one_time', '{"kind":"speedster","targetDistanceKm":50,"bandMaxDistanceKm":57.5,"maxTimeS":7200}', 30, 'ride'),
  ('speedster_ride_50k_silver', 'speedster', '50K Ride Pace', 2, 'Silver', 'Ride 50K under 1:40:00', 'one_time', '{"kind":"speedster","targetDistanceKm":50,"bandMaxDistanceKm":57.5,"maxTimeS":6000}', 70, 'ride'),
  ('speedster_ride_50k_gold', 'speedster', '50K Ride Pace', 3, 'Gold', 'Ride 50K under 1:26:00', 'one_time', '{"kind":"speedster","targetDistanceKm":50,"bandMaxDistanceKm":57.5,"maxTimeS":5160}', 120, 'ride'),
  ('speedster_ride_50k_elite', 'speedster', '50K Ride Pace', 4, 'Elite', 'Ride 50K under 1:15:00', 'one_time', '{"kind":"speedster","targetDistanceKm":50,"bandMaxDistanceKm":57.5,"maxTimeS":4500}', 190, 'ride'),

  -- Speedster / Metric Century Pace
  ('speedster_ride_100k_bronze', 'speedster', 'Metric Century Pace', 1, 'Bronze', 'Ride 100K under 4:00:00', 'one_time', '{"kind":"speedster","targetDistanceKm":100,"bandMaxDistanceKm":115,"maxTimeS":14400}', 60, 'ride'),
  ('speedster_ride_100k_silver', 'speedster', 'Metric Century Pace', 2, 'Silver', 'Ride 100K under 3:20:00', 'one_time', '{"kind":"speedster","targetDistanceKm":100,"bandMaxDistanceKm":115,"maxTimeS":12000}', 110, 'ride'),
  ('speedster_ride_100k_gold', 'speedster', 'Metric Century Pace', 3, 'Gold', 'Ride 100K under 3:00:00', 'one_time', '{"kind":"speedster","targetDistanceKm":100,"bandMaxDistanceKm":115,"maxTimeS":10800}', 180, 'ride')
on conflict (code) do nothing;
