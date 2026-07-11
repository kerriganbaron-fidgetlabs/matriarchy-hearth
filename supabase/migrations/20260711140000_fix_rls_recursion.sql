-- Fix RLS recursion: policies must not subquery their own table directly.
-- Helpers run as security definer (owner bypasses RLS), breaking the cycle.

create or replace function is_space_member(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from space_members where space_id = sid and user_id = auth.uid()
  )
$$;

-- spaces: was subquerying space_members (whose policy subqueried itself).
drop policy if exists spaces_select on spaces;
create policy spaces_select on spaces for select using (
  not is_private or is_steward() or is_space_member(id)
);

drop policy if exists space_members_select on space_members;
create policy space_members_select on space_members for select using (
  user_id = auth.uid() or is_steward() or is_space_member(space_id)
);

drop policy if exists space_members_insert on space_members;
create policy space_members_insert on space_members for insert with check (
  is_steward() or (current_trust() in ('vouched', 'steward') and is_space_member(space_id))
);

-- profiles: the update policy subqueried profiles itself. Replace with a
-- clean owner policy plus a trigger that stops self-promotion.
drop policy if exists profiles_update on profiles;
drop policy if exists profiles_steward_update on profiles;
create policy profiles_update on profiles for update
  using (id = auth.uid() or is_steward())
  with check (id = auth.uid() or is_steward());

create or replace function protect_trust_level() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.trust_level is distinct from old.trust_level
     and auth.uid() is not null      -- service role and SQL admin carry no JWT
     and not is_steward() then
    raise exception 'trust level changes are steward actions';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_protect_trust on profiles;
create trigger profiles_protect_trust before update on profiles
  for each row execute function protect_trust_level();
