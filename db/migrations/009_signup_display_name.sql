-- Extends the handle_new_user trigger (from 001_init.sql) to pick up a
-- display name entered at signup — the client passes it via Supabase's
-- signUp() `options.data`, which lands in auth.users.raw_user_meta_data,
-- readable here without needing an authenticated API call (there's no
-- session yet at the moment of signup, since email confirmation is
-- required before login).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.player_state (user_id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;
