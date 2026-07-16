-- Display names are written server-side only (via api/profile/display-name.ts,
-- using the service role key, or set at signup via the handle_new_user
-- trigger in 009) — no client-side UPDATE policy is added, so this doesn't
-- open a way for users to directly patch their own XP/level/streak via the
-- REST API.
alter table player_state add column if not exists display_name text;
