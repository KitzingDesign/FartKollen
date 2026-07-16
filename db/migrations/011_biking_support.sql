-- Adds a normalized sport dimension to activities. Existing rows were all
-- synced under the old runs-only filter, so 'run' is a correct default/backfill
-- for everything already in the table.
alter table activities add column if not exists sport text not null default 'run' check (sport in ('run', 'ride'));
