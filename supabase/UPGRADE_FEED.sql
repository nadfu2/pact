-- Pact: Friends feed ("share what you're up to").
-- Run this once in the Supabase SQL editor. Safe to run again.
-- Privacy: a post is only ever visible to you and to your accepted friends (people in your contacts both ways).
-- Nobody else can read it, and blocked people never see it. Posts are written only through post_status().

create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  body        text not null default '' check (char_length(body) <= 500),
  plan_title  text not null default '' check (char_length(plan_title) <= 120),
  plan_when   text not null default '' check (char_length(plan_when) <= 60),
  created_at  timestamptz not null default now()
);
create index if not exists posts_user_created_idx on public.posts (user_id, created_at desc);
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;     -- no direct access: everything goes through the functions below

create or replace function public.post_status(p_body text, p_plan_title text default '', p_plan_when text default '')
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'not_signed_in'; end if;
  if char_length(coalesce(p_body, '')) = 0 and char_length(coalesce(p_plan_title, '')) = 0 then return 'empty'; end if;
  insert into public.posts (user_id, body, plan_title, plan_when)
    values (auth.uid(), left(coalesce(p_body, ''), 500), left(coalesce(p_plan_title, ''), 120), left(coalesce(p_plan_when, ''), 60));
  return 'ok';
end $$;

create or replace function public.delete_post(p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from public.posts where id = p_id and user_id = auth.uid();
$$;

-- Your posts and your friends' posts, newest first.
create or replace function public.my_feed(p_limit int default 40)
returns table (id uuid, user_id uuid, display_name text, username text, avatar text, body text, plan_title text, plan_when text, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = public as $$
  select po.id, po.user_id, p.display_name, p.username, p.avatar, po.body, po.plan_title, po.plan_when, po.created_at, (po.user_id = auth.uid())
  from public.posts po join public.profiles p on p.id = po.user_id
  where auth.uid() is not null
    and (po.user_id = auth.uid()
         or (exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = po.user_id)
             and not public.is_blocked_between(auth.uid(), po.user_id)))
  order by po.created_at desc
  limit greatest(1, least(coalesce(p_limit, 40), 100));
$$;

revoke all on function public.post_status(text, text, text), public.delete_post(uuid), public.my_feed(int) from public, anon;
grant execute on function public.post_status(text, text, text), public.delete_post(uuid), public.my_feed(int) to authenticated;
