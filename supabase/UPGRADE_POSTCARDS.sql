-- Pact: postcards (24-hour photo posts) and photo feed posts.
-- Run this once in the Supabase SQL editor, AFTER UPGRADE_FEED.sql. Safe to run again.
-- Privacy is unchanged: only you and your accepted friends can see a post or postcard; blocked people never do.
-- A postcard disappears from friends' screens after 24 hours. You can still see your own for 7 days (for your weekly recap).

alter table public.posts add column if not exists kind  text not null default 'post';
alter table public.posts add column if not exists image text not null default '';
alter table public.posts add column if not exists tags  text not null default '';
do $$ begin
  alter table public.posts add constraint posts_kind_check check (kind in ('post', 'postcard'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.posts add constraint posts_image_check check (char_length(image) <= 600 and (image = '' or image like 'https://%'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.posts add constraint posts_tags_check check (char_length(tags) <= 80);
exception when duplicate_object then null; end $$;

create or replace function public.post_item(p_body text default '', p_kind text default 'post', p_image text default '', p_tags text default '', p_plan_title text default '', p_plan_when text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then return null; end if;
  if p_kind not in ('post', 'postcard') then return null; end if;
  if char_length(coalesce(p_body, '')) = 0 and char_length(coalesce(p_image, '')) = 0 and char_length(coalesce(p_plan_title, '')) = 0 then return null; end if;
  if coalesce(p_image, '') <> '' and p_image not like 'https://%' then return null; end if;
  insert into public.posts (user_id, kind, body, image, tags, plan_title, plan_when)
    values (auth.uid(), p_kind, left(coalesce(p_body, ''), 500), left(coalesce(p_image, ''), 600), left(coalesce(p_tags, ''), 80), left(coalesce(p_plan_title, ''), 120), left(coalesce(p_plan_when, ''), 60))
    returning id into v_id;
  return v_id;
end $$;

create or replace function public.edit_post(p_id uuid, p_body text) returns void
language sql security definer set search_path = public as $$
  update public.posts set body = left(coalesce(p_body, ''), 500) where id = p_id and user_id = auth.uid();
$$;

drop function if exists public.my_feed(int);
create or replace function public.my_feed(p_limit int default 60)
returns table (id uuid, user_id uuid, display_name text, username text, avatar text, body text, plan_title text, plan_when text, created_at timestamptz, mine boolean, kind text, image text, tags text)
language sql stable security definer set search_path = public as $$
  select po.id, po.user_id, p.display_name, p.username, p.avatar, po.body, po.plan_title, po.plan_when, po.created_at, (po.user_id = auth.uid()), po.kind, po.image, po.tags
  from public.posts po join public.profiles p on p.id = po.user_id
  where auth.uid() is not null
    and (po.kind = 'post' or po.created_at > now() - interval '24 hours')
    and (po.user_id = auth.uid()
         or (exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = po.user_id)
             and not public.is_blocked_between(auth.uid(), po.user_id)))
  order by po.created_at desc
  limit greatest(1, least(coalesce(p_limit, 60), 100));
$$;

-- Your own postcards from the last few days (for the weekly recap). Nobody else can call this for you.
create or replace function public.my_postcards(p_days int default 7)
returns table (id uuid, body text, image text, tags text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select po.id, po.body, po.image, po.tags, po.created_at from public.posts po
  where auth.uid() is not null and po.user_id = auth.uid() and po.kind = 'postcard'
    and po.created_at > now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 30)))
  order by po.created_at asc;
$$;

revoke all on function public.post_item(text, text, text, text, text, text), public.edit_post(uuid, text), public.my_feed(int), public.my_postcards(int) from public, anon;
grant execute on function public.post_item(text, text, text, text, text, text), public.edit_post(uuid, text), public.my_feed(int), public.my_postcards(int) to authenticated;
