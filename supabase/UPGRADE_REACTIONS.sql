-- Likes, comments, and replies (with optional selfie) on feed posts and postcards.
-- Run once in the Supabase SQL editor. Needs UPGRADE_FEED.sql and UPGRADE_POSTCARDS.sql first.
-- People can only like or comment on a post they are allowed to see (their own, or a friend's).

create table if not exists public.post_likes (
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table if not exists public.post_comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  body       text not null default '' check (char_length(body) <= 300),
  image      text not null default '' check (char_length(image) <= 600),
  created_at timestamptz not null default now()
);
create index if not exists post_comments_post_idx on public.post_comments (post_id, created_at);
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
-- No direct table access: everything goes through the functions below.

create or replace function public.can_see_post(p_post uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.posts po
    where po.id = p_post and auth.uid() is not null
      and (po.user_id = auth.uid()
           or (exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = po.user_id)
               and not public.is_blocked_between(auth.uid(), po.user_id))));
$$;

create or replace function public.toggle_like(p_post uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.can_see_post(p_post) then return false; end if;
  if exists (select 1 from public.post_likes where post_id = p_post and user_id = auth.uid()) then
    delete from public.post_likes where post_id = p_post and user_id = auth.uid();
    return false;
  end if;
  insert into public.post_likes (post_id, user_id) values (p_post, auth.uid());
  return true;
end $$;

create or replace function public.add_comment(p_post uuid, p_body text default '', p_image text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.can_see_post(p_post) then return null; end if;
  if char_length(coalesce(p_body, '')) = 0 and char_length(coalesce(p_image, '')) = 0 then return null; end if;
  insert into public.post_comments (post_id, user_id, body, image)
    values (p_post, auth.uid(), left(coalesce(p_body, ''), 300), left(coalesce(p_image, ''), 600))
    returning id into v_id;
  return v_id;
end $$;

create or replace function public.delete_comment(p_id uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.post_comments where id = p_id and user_id = auth.uid();
$$;

create or replace function public.post_comments_for(p_post uuid)
returns table (id uuid, user_id uuid, display_name text, username text, avatar text, body text, image text, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = public as $$
  select c.id, c.user_id, p.display_name, p.username, p.avatar, c.body, c.image, c.created_at, (c.user_id = auth.uid())
  from public.post_comments c join public.profiles p on p.id = c.user_id
  where public.can_see_post(p_post) and c.post_id = p_post
  order by c.created_at asc
  limit 200;
$$;

create or replace function public.post_activity(p_posts uuid[])
returns table (post_id uuid, likes int, liked boolean, comments int)
language sql stable security definer set search_path = public as $$
  select po.id,
         (select count(*)::int from public.post_likes l where l.post_id = po.id),
         exists (select 1 from public.post_likes l where l.post_id = po.id and l.user_id = auth.uid()),
         (select count(*)::int from public.post_comments c where c.post_id = po.id)
  from public.posts po
  where po.id = any(coalesce(p_posts, '{}'::uuid[])) and public.can_see_post(po.id);
$$;

revoke all on function public.can_see_post(uuid), public.toggle_like(uuid), public.add_comment(uuid, text, text), public.delete_comment(uuid), public.post_comments_for(uuid), public.post_activity(uuid[]) from public, anon;
grant execute on function public.can_see_post(uuid), public.toggle_like(uuid), public.add_comment(uuid, text, text), public.delete_comment(uuid), public.post_comments_for(uuid), public.post_activity(uuid[]) to authenticated;
