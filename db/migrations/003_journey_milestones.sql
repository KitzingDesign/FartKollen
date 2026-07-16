-- Static reference data: waypoints along a Stockholm -> Gothenburg route.
-- Avatar position is derived client-side by interpolating player_state.total_distance_m
-- between the two bracketing milestones — no per-user progress row needed.

create table if not exists journey_milestones (
  id uuid primary key default gen_random_uuid(),
  order_index integer not null unique,
  distance_m_threshold numeric not null,
  label text not null,
  map_x numeric not null,
  map_y numeric not null
);

alter table journey_milestones enable row level security;

create policy "journey_milestones_select_all" on journey_milestones
  for select using (true);

insert into journey_milestones (order_index, distance_m_threshold, label, map_x, map_y) values
  (1, 0, 'Stockholm', 950, 60),
  (2, 35000, 'Södertälje', 880, 90),
  (3, 95000, 'Nyköping', 820, 130),
  (4, 160000, 'Norrköping', 760, 150),
  (5, 200000, 'Linköping', 700, 170),
  (6, 225000, 'Mjölby', 650, 180),
  (7, 260000, 'Tranås', 600, 200),
  (8, 320000, 'Jönköping', 520, 230),
  (9, 335000, 'Habo', 470, 235),
  (10, 380000, 'Falköping', 400, 250),
  (11, 400000, 'Skövde', 350, 240),
  (12, 415000, 'Skara', 300, 250),
  (13, 430000, 'Vara', 230, 260),
  (14, 450000, 'Alingsås', 140, 270),
  (15, 470000, 'Göteborg', 60, 290)
on conflict (order_index) do nothing;
