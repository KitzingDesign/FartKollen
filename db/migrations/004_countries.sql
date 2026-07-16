-- Replaces the point-to-point journey_milestones concept: cumulative
-- distance run is compared against each country's approximate greatest
-- length (its longest straight-line extent — the commonly-cited "Chile is
-- 4,270 km long" style stat, not a surveyed figure). A country counts as
-- conquered once total distance run reaches or exceeds its length.
drop table if exists journey_milestones;

create table if not exists countries (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  length_km numeric not null
);

alter table countries enable row level security;

create policy "countries_select_all" on countries
  for select using (true);

insert into countries (name, length_km) values
  ('Vatican City', 1.4),
  ('Monaco', 4),
  ('San Marino', 13),
  ('Liechtenstein', 24),
  ('Malta', 27),
  ('Barbados', 34),
  ('Singapore', 50),
  ('Luxembourg', 82),
  ('Lebanon', 217),
  ('Jamaica', 235),
  ('Cyprus', 240),
  ('Belgium', 280),
  ('Netherlands', 300),
  ('Switzerland', 348),
  ('Denmark', 360),
  ('Taiwan', 394),
  ('Sri Lanka', 435),
  ('Israel', 470),
  ('Ireland', 486),
  ('Iceland', 500),
  ('Hungary', 528),
  ('Portugal', 561),
  ('Austria', 575),
  ('Poland', 649),
  ('Germany', 876),
  ('Finland', 1160),
  ('Italy', 1300),
  ('United Kingdom', 1349),
  ('Sweden', 1572),
  ('New Zealand', 1600),
  ('Vietnam', 1650),
  ('Norway', 1752),
  ('Japan', 3000),
  ('India', 3214),
  ('Argentina', 3700),
  ('Chile', 4270),
  ('United States', 4313),
  ('Canada', 4600),
  ('China', 5500),
  ('Russia', 9000)
on conflict (name) do nothing;
