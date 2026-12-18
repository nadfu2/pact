-- Place photos: postcards that people choose to keep on a place (an Ideas card).
-- Run once in the Supabase SQL editor. Needs UPGRADE_FEED.sql (friends) and UPGRADE_IDEA_NOTES.sql. Safe to run again.
-- Privacy: only YOU and your accepted friends can see a place photo, never strangers, never blocked people.
-- Nothing is kept unless the person who took the photo chooses "Add to place". They can remove it any time.

create table if not exists public.idea_photos (
  id         uuid primary key default gen_random_uuid(),
  idea_key   text not null check (char_length(idea_key) between 1 and 160),
  user_id    uuid not null references auth.users(id) on delete cascade,
  image      text not null check (char_length(image) <= 600 and image like 'https://%'),
  note       text not null default '' check (char_length(note) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists idea_photos_key_idx on public.idea_photos (idea_key, created_at desc);
alter table public.idea_photos enable row level security;
-- No direct table access: everything goes through the functions below.

create or replace function public.add_idea_photo(p_key text, p_image text, p_note text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null or char_length(coalesce(p_key, '')) = 0 then return null; end if;
  if coalesce(p_image, '') = '' or p_image not like 'https://%' then return null; end if;
  insert into public.idea_photos (idea_key, user_id, image, note)
    values (left(p_key, 160), auth.uid(), left(p_image, 600), left(trim(coalesce(p_note, '')), 200))
    returning id into v_id;
  return v_id;
end $$;

-- Photos on the given places from you and your friends, newest first.
create or replace function public.idea_photos_for(p_keys text[])
returns table (id uuid, idea_key text, user_id uuid, display_name text, username text, avatar text, image text, note text, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = public as $$
  select ph.id, ph.idea_key, ph.user_id, p.display_name, p.username, p.avatar, ph.image, ph.note, ph.created_at, (ph.user_id = auth.uid())
  from public.idea_photos ph join public.profiles p on p.id = ph.user_id
  where auth.uid() is not null
    and ph.idea_key = any(coalesce(p_keys, '{}'::text[]))
    and (ph.user_id = auth.uid()
         or (exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = ph.user_id)
             and not public.is_blocked_between(auth.uid(), ph.user_id)))
  order by ph.created_at desc
  limit 400;
$$;

create or replace function public.delete_idea_photo(p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from public.idea_photos where id = p_id and user_id = auth.uid();
$$;

revoke all on function public.add_idea_photo(text, text, text), public.idea_photos_for(text[]), public.delete_idea_photo(uuid) from public, anon;
grant execute on function public.add_idea_photo(text, text, text), public.idea_photos_for(text[]), public.delete_idea_photo(uuid) to authenticated;
