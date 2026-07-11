-- Matriarchy Hearth — UGC store (The Community)
-- This database never travels to forks. GDPR erasure applies here in full.
-- Commons invariants (never-delete, world-readable) explicitly do NOT apply.

create type trust_level as enum ('new', 'member', 'vouched', 'steward');
create type report_status as enum ('open', 'reviewed', 'actioned', 'dismissed');
create type mod_action as enum ('note', 'hide', 'unhide', 'cooldown', 'silence', 'ban', 'restore');
create type session_status as enum ('in_progress', 'completed');
create type showcase_status as enum ('offered', 'published', 'withdrawn');

-- ---------------------------------------------------------------------------
-- Profiles: private by default. Pseudonyms welcome. No legal names collected.
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9_-]{2,29}$'),
  display_name text,
  pronouns text,
  bio text,
  is_discoverable boolean not null default false,
  trust_level trust_level not null default 'new',
  created_at timestamptz not null default now()
);

create table blocks (
  blocker_id uuid not null references profiles (id) on delete cascade,
  blocked_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table mutes (
  muter_id uuid not null references profiles (id) on delete cascade,
  muted_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (muter_id, muted_id),
  check (muter_id <> muted_id)
);

create table vouches (
  voucher_id uuid not null references profiles (id) on delete cascade,
  vouched_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (voucher_id, vouched_id),
  check (voucher_id <> vouched_id)
);

-- ---------------------------------------------------------------------------
-- Forum: spaces, threads, posts, reactions
-- ---------------------------------------------------------------------------
create table spaces (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,49}$'),
  name text not null,
  description text,
  is_private boolean not null default false,   -- invite-only identity spaces
  is_unindexed boolean not null default false, -- kept out of sitemaps/search
  created_by uuid references profiles (id),
  created_at timestamptz not null default now()
);

create table space_members (
  space_id uuid not null references spaces (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  invited_by uuid references profiles (id),
  created_at timestamptz not null default now(),
  primary key (space_id, user_id)
);

create table threads (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces (id) on delete cascade,
  author_id uuid not null references profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 200),
  is_hidden boolean not null default false,
  is_locked boolean not null default false,
  slow_mode_seconds integer not null default 0 check (slow_mode_seconds >= 0),
  created_at timestamptz not null default now(),
  last_post_at timestamptz not null default now()
);

create table posts (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references threads (id) on delete cascade,
  author_id uuid not null references profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 20000),
  is_hidden boolean not null default false,
  hidden_reason text,
  held_for_review boolean not null default false,
  classifier_score numeric,
  created_at timestamptz not null default now(),
  edited_at timestamptz
);
create index posts_thread_idx on posts (thread_id, created_at);
create index posts_author_idx on posts (author_id, created_at);

create table reactions (
  post_id uuid not null references posts (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  kind text not null check (kind in ('heart', 'sparkle', 'strength', 'witness')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, kind)
);

-- ---------------------------------------------------------------------------
-- Moderation: reports, queue, graduated logged actions
-- ---------------------------------------------------------------------------
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles (id) on delete cascade,
  post_id uuid references posts (id) on delete cascade,
  profile_id uuid references profiles (id) on delete cascade,
  reason text not null,
  context text,
  status report_status not null default 'open',
  created_at timestamptz not null default now(),
  check (post_id is not null or profile_id is not null)
);

create table moderation_actions (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references profiles (id),
  target_user_id uuid references profiles (id) on delete cascade,
  target_post_id uuid references posts (id) on delete cascade,
  action mod_action not null,
  reason text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index mod_actions_user_idx on moderation_actions (target_user_id, action, created_at);

-- ---------------------------------------------------------------------------
-- The Hearth: durable, private, deletable founder sessions
-- ---------------------------------------------------------------------------
create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  title text not null default 'Untitled session',
  current_act smallint not null default 1 check (current_act between 1 and 5),
  status session_status not null default 'in_progress',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table session_stages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  act smallint not null check (act between 1 and 5),
  input jsonb,
  output jsonb,
  created_at timestamptz not null default now()
);
create index session_stages_idx on session_stages (session_id, act);

-- Quarantined witness testimony: scoped to one session, read by the Weaver
-- stage only, deleted with the session, never enters the commons.
create table witness_testimony (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  content jsonb not null,
  created_at timestamptz not null default now()
);

create table showcase_offers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  session_id uuid references sessions (id) on delete set null,
  story_md text not null,
  consent_showcase boolean not null default false,
  consent_distill boolean not null default false,
  status showcase_status not null default 'offered',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create or replace function current_trust() returns trust_level
language sql stable security definer set search_path = public as $$
  select coalesce((select trust_level from profiles where id = auth.uid()), 'new'::trust_level)
$$;

create or replace function is_steward() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select trust_level = 'steward' from profiles where id = auth.uid()), false)
$$;

create or replace function is_banned(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from moderation_actions
    where target_user_id = uid
      and action in ('ban', 'silence')
      and (expires_at is null or expires_at > now())
      and not exists (
        select 1 from moderation_actions r
        where r.target_user_id = uid and r.action = 'restore' and r.created_at > moderation_actions.created_at
      )
  )
$$;

create or replace function can_read_space(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from spaces s
    where s.id = sid
      and (not s.is_private
           or is_steward()
           or exists (select 1 from space_members m where m.space_id = sid and m.user_id = auth.uid()))
  )
$$;

-- Auto-create profile on signup. Handle from a random suffix; user renames later.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, handle)
  values (new.id, 'founder-' || substr(replace(new.id::text, '-', ''), 1, 10));
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Trust-level mechanics on posting: bans, slow mode, first-posts-held.
create or replace function before_post_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  t trust_level;
  slow integer;
  last_post timestamptz;
  prior_count integer;
  thread_locked boolean;
begin
  if is_banned(new.author_id) then
    raise exception 'posting unavailable for this account';
  end if;

  select is_locked, slow_mode_seconds into thread_locked, slow from threads where id = new.thread_id;
  if thread_locked and not is_steward() then
    raise exception 'thread is locked';
  end if;

  if slow > 0 then
    select max(created_at) into last_post from posts where thread_id = new.thread_id and author_id = new.author_id;
    if last_post is not null and last_post > now() - make_interval(secs => slow) then
      raise exception 'slow mode: please wait before posting again';
    end if;
  end if;

  select trust_level into t from profiles where id = new.author_id;
  if t = 'new' then
    select count(*) into prior_count from posts where author_id = new.author_id;
    if prior_count < 5 then
      new.held_for_review := true;
    end if;
    -- No links or images for new accounts.
    if new.body ~* 'https?://' or new.body ~ '!\[' then
      raise exception 'links and images unlock after your first posts are reviewed';
    end if;
  end if;

  return new;
end;
$$;
create trigger posts_before_insert before insert on posts
  for each row execute function before_post_insert();

create or replace function after_post_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update threads set last_post_at = new.created_at where id = new.thread_id;
  return new;
end;
$$;
create trigger posts_after_insert after insert on posts
  for each row execute function after_post_insert();

-- Vouching promotes member -> vouched at two vouches.
create or replace function after_vouch_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from vouches where vouched_id = new.vouched_id) >= 2 then
    update profiles set trust_level = 'vouched'
    where id = new.vouched_id and trust_level = 'member';
  end if;
  return new;
end;
$$;
create trigger vouches_after_insert after insert on vouches
  for each row execute function after_vouch_insert();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table profiles enable row level security;
alter table blocks enable row level security;
alter table mutes enable row level security;
alter table vouches enable row level security;
alter table spaces enable row level security;
alter table space_members enable row level security;
alter table threads enable row level security;
alter table posts enable row level security;
alter table reactions enable row level security;
alter table reports enable row level security;
alter table moderation_actions enable row level security;
alter table sessions enable row level security;
alter table session_stages enable row level security;
alter table witness_testimony enable row level security;
alter table showcase_offers enable row level security;

-- Profiles: private by default.
create policy profiles_select on profiles for select using (
  id = auth.uid() or is_discoverable or is_steward()
);
create policy profiles_update on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and trust_level = (select trust_level from profiles p2 where p2.id = auth.uid()));
create policy profiles_steward_update on profiles for update using (is_steward());

-- Blocks and mutes: yours only.
create policy blocks_all on blocks for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy mutes_all on mutes for all using (muter_id = auth.uid()) with check (muter_id = auth.uid());

-- Vouches: vouched+ can vouch; anyone can see who vouched them.
create policy vouches_select on vouches for select using (
  voucher_id = auth.uid() or vouched_id = auth.uid() or is_steward()
);
create policy vouches_insert on vouches for insert with check (
  voucher_id = auth.uid() and current_trust() in ('vouched', 'steward')
);

-- Spaces: reading is open (public spaces, anonymous included); private spaces members-only.
create policy spaces_select on spaces for select using (
  not is_private
  or is_steward()
  or exists (select 1 from space_members m where m.space_id = id and m.user_id = auth.uid())
);
create policy spaces_insert on spaces for insert with check (is_steward());
create policy spaces_update on spaces for update using (is_steward());

create policy space_members_select on space_members for select using (
  user_id = auth.uid() or is_steward()
  or exists (select 1 from space_members m where m.space_id = space_members.space_id and m.user_id = auth.uid())
);
create policy space_members_insert on space_members for insert with check (
  is_steward() or (
    current_trust() in ('vouched', 'steward')
    and exists (select 1 from space_members m where m.space_id = space_members.space_id and m.user_id = auth.uid())
  )
);

-- Threads: world-readable in readable spaces; hidden visible to author and stewards.
create policy threads_select on threads for select using (
  can_read_space(space_id) and (not is_hidden or author_id = auth.uid() or is_steward())
);
create policy threads_insert on threads for insert with check (
  author_id = auth.uid() and can_read_space(space_id) and not is_banned(auth.uid())
);
create policy threads_update_own on threads for update using (author_id = auth.uid());
create policy threads_update_steward on threads for update using (is_steward());

-- Posts: same visibility rule; held posts visible to author and stewards.
create policy posts_select on posts for select using (
  exists (select 1 from threads t where t.id = thread_id and can_read_space(t.space_id))
  and ((not is_hidden and not held_for_review) or author_id = auth.uid() or is_steward())
);
create policy posts_insert on posts for insert with check (author_id = auth.uid());
create policy posts_update_own on posts for update using (author_id = auth.uid())
  with check (author_id = auth.uid());
create policy posts_update_steward on posts for update using (is_steward());
create policy posts_delete_own on posts for delete using (author_id = auth.uid());

create policy reactions_select on reactions for select using (true);
create policy reactions_insert on reactions for insert with check (user_id = auth.uid() and not is_banned(auth.uid()));
create policy reactions_delete on reactions for delete using (user_id = auth.uid());

-- Reports: reporter writes, reporter and stewards read.
create policy reports_select on reports for select using (reporter_id = auth.uid() or is_steward());
create policy reports_insert on reports for insert with check (reporter_id = auth.uid());
create policy reports_update on reports for update using (is_steward());

-- Moderation log: stewards only.
create policy mod_actions_select on moderation_actions for select using (is_steward());
create policy mod_actions_insert on moderation_actions for insert with check (actor_id = auth.uid() and is_steward());

-- Sessions: owner-only, all operations. Real deletion via cascade.
create policy sessions_all on sessions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy session_stages_all on session_stages for all using (
  exists (select 1 from sessions s where s.id = session_id and s.user_id = auth.uid())
) with check (
  exists (select 1 from sessions s where s.id = session_id and s.user_id = auth.uid())
);
create policy witness_all on witness_testimony for all using (
  exists (select 1 from sessions s where s.id = session_id and s.user_id = auth.uid())
) with check (
  exists (select 1 from sessions s where s.id = session_id and s.user_id = auth.uid())
);

-- Showcase: owner writes and reads own; published stories are world-readable.
create policy showcase_select on showcase_offers for select using (
  user_id = auth.uid() or status = 'published' or is_steward()
);
create policy showcase_insert on showcase_offers for insert with check (user_id = auth.uid());
create policy showcase_update_own on showcase_offers for update using (user_id = auth.uid());
create policy showcase_update_steward on showcase_offers for update using (is_steward());
create policy showcase_delete_own on showcase_offers for delete using (user_id = auth.uid());
