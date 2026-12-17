-- The jar: "One good thing" marbles, yours, and shared jars with one friend.
-- Run once in the Supabase SQL editor. Needs UPGRADE_FEED.sql first (friends/contacts).
-- Your own jar is only visible to you. A shared jar is only visible to its two people.

create table if not exists public.jars (
  id         uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.jar_members (
  jar_id  uuid not null references public.jars(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (jar_id, user_id)
);
create table if not exists public.jar_items (
  id         uuid primary key default gen_random_uuid(),
  jar_id     uuid references public.jars(id) on delete cascade,   -- null = your own jar
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 80),
  kind       text not null default 'me' check (kind in ('together','outside','me')),
  note       text not null default '' check (char_length(note) <= 300),
  image      text not null default '' check (char_length(image) <= 600),
  day        date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists jar_items_user_idx on public.jar_items (user_id, created_at desc);
create index if not exists jar_items_jar_idx  on public.jar_items (jar_id, created_at desc);
alter table public.jars enable row level security;
alter table public.jar_members enable row level security;
alter table public.jar_items enable row level security;
-- No direct table access: everything goes through the functions below.

create or replace function public.in_jar(p_jar uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (select 1 from public.jar_members m where m.jar_id = p_jar and m.user_id = auth.uid());
$$;

create or replace function public.add_jar_item(p_jar uuid, p_title text, p_kind text default 'me', p_note text default '', p_image text default '', p_day date default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null or char_length(trim(coalesce(p_title, ''))) = 0 then return null; end if;
  if p_jar is not null and not public.in_jar(p_jar) then return null; end if;
  insert into public.jar_items (jar_id, user_id, title, kind, note, image, day)
    values (p_jar, auth.uid(), left(trim(p_title), 80), case when p_kind in ('together','outside','me') then p_kind else 'me' end,
            left(coalesce(p_note, ''), 300), left(coalesce(p_image, ''), 600), coalesce(p_day, current_date))
    returning id into v_id;
  return v_id;
end $$;

create or replace function public.update_jar_item(p_id uuid, p_note text, p_image text)
returns void language sql security definer set search_path = public as $$
  update public.jar_items set note = left(coalesce(p_note, ''), 300), image = left(coalesce(p_image, ''), 600)
  where id = p_id and user_id = auth.uid();
$$;

create or replace function public.delete_jar_item(p_id uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.jar_items where id = p_id and user_id = auth.uid();
$$;

-- p_jar null = your own jar; otherwise a shared jar you are in.
create or replace function public.jar_items_for(p_jar uuid default null)
returns table (id uuid, user_id uuid, display_name text, kind text, title text, note text, image text, day date, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = public as $$
  select i.id, i.user_id, p.display_name, i.kind, i.title, i.note, i.image, i.day, i.created_at, (i.user_id = auth.uid())
  from public.jar_items i join public.profiles p on p.id = i.user_id
  where auth.uid() is not null
    and ((p_jar is null and i.jar_id is null and i.user_id = auth.uid()) or (p_jar is not null and i.jar_id = p_jar and public.in_jar(p_jar)))
  order by i.created_at asc
  limit 500;
$$;

-- Starts (or finds) the shared jar between you and one friend.
create or replace function public.start_shared_jar(p_friend uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_jar uuid;
begin
  if auth.uid() is null or p_friend is null or p_friend = auth.uid() then return null; end if;
  if not exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = p_friend)
     or public.is_blocked_between(auth.uid(), p_friend) then return null; end if;
  select m1.jar_id into v_jar from public.jar_members m1 join public.jar_members m2 on m2.jar_id = m1.jar_id
    where m1.user_id = auth.uid() and m2.user_id = p_friend
      and (select count(*) from public.jar_members x where x.jar_id = m1.jar_id) = 2
    limit 1;
  if v_jar is not null then return v_jar; end if;
  insert into public.jars (created_by) values (auth.uid()) returning id into v_jar;
  insert into public.jar_members (jar_id, user_id) values (v_jar, auth.uid()), (v_jar, p_friend);
  return v_jar;
end $$;

create or replace function public.my_shared_jars()
returns table (jar_id uuid, friend_id uuid, display_name text, avatar text, items int)
language sql stable security definer set search_path = public as $$
  select m.jar_id, o.user_id, p.display_name, p.avatar, (select count(*)::int from public.jar_items i where i.jar_id = m.jar_id)
  from public.jar_members m
  join public.jar_members o on o.jar_id = m.jar_id and o.user_id <> m.user_id
  join public.profiles p on p.id = o.user_id
  where m.user_id = auth.uid() and (select count(*) from public.jar_members x where x.jar_id = m.jar_id) = 2;
$$;

revoke all on function public.in_jar(uuid), public.add_jar_item(uuid, text, text, text, text, date), public.update_jar_item(uuid, text, text), public.delete_jar_item(uuid), public.jar_items_for(uuid), public.start_shared_jar(uuid), public.my_shared_jars() from public, anon;
grant execute on function public.in_jar(uuid), public.add_jar_item(uuid, text, text, text, text, date), public.update_jar_item(uuid, text, text), public.delete_jar_item(uuid), public.jar_items_for(uuid), public.start_shared_jar(uuid), public.my_shared_jars() to authenticated;
