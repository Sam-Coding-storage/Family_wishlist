-- The original handle_new_user() trigger let a duplicate username abort the
-- whole signup (Postgres unique_violation -> Supabase reports an opaque
-- "Database error saving new user"). Make the trigger defensive so a
-- collision just drops the username instead of failing account creation,
-- and add an RPC so the app can check availability up front and show a
-- clear "username taken" error before ever calling auth.signUp.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'username', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
exception
  when unique_violation then
    insert into public.profiles (id, display_name, username, avatar_url)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
      null,
      new.raw_user_meta_data ->> 'avatar_url'
    );
    return new;
end;
$$;

create function public.is_username_available(check_username text)
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select not exists (
    select 1 from public.profiles where username = check_username
  );
$$;

grant execute on function public.is_username_available(text) to anon, authenticated;
