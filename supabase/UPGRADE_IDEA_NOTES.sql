-- Friends' notes on ideas: "Maya loved this" and "What friends said".
-- Run once in the Supabase SQL editor. Needs UPGRADE_FEED.sql first (friends/contacts).
-- You only ever see notes from your own friends (and yourself), never strangers.

create table if not exists public.idea_notes (
  idea_key   text not null check (char_length(idea_key) between 1 and 160),
  user_id    uuid not null references auth.users(id) on delete cascade,
  loved      boolean not null default false,
  note       text not null default '' check (char_length(note) <= 200),
  updated_at timestamptz not null default now(),
  primary key (idea_key, user_id)
);
alter table public.idea_notes enable row level security;
-- No direct table access: everything goes through the functions below.

create or replace function public.set_idea_note(p_key text, p_loved boolean, p_note text default '')
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or char_length(coalesce(p_key, '')) = 0 then return; end if;
  if not coalesce(p_loved, false) and char_length(trim(coalesce(p_note, ''))) = 0 then
    delete from public.idea_notes where idea_key = left(p_key, 160) and user_id = auth.uid();
    return;
  end if;
  insert into public.idea_notes (idea_key, user_id, loved, note)
    values (left(p_key, 160), auth.uid(), coalesce(p_loved, false), left(trim(coalesce(p_note, '')), 200))
  on conflict (idea_key, user_id) do update
    set loved = excluded.loved, note = excluded.note, updated_at = now();
end $$;

-- Notes on the given ideas from you and your friends.
create or replace function public.idea_notes_for(p_keys text[])
returns table (idea_key text, user_id uuid, display_name text, username text, avatar text, loved boolean, note text, mine boolean)
language sql stable security definer set search_path = public as $$
  select n.idea_key, n.user_id, p.display_name, p.username, p.avatar, n.loved, n.note, (n.user_id = auth.uid())
  from public.idea_notes n join public.profiles p on p.id = n.user_id
  where auth.uid() is not null
    and n.idea_key = any(coalesce(p_keys, '{}'::text[]))
    and (n.user_id = auth.uid()
         or (exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = n.user_id)
             and not public.is_blocked_between(auth.uid(), n.user_id)))
  order by n.updated_at desc
  limit 400;
$$;

revoke all on function public.set_idea_note(text, boolean, text), public.idea_notes_for(text[]) from public, anon;
grant execute on function public.set_idea_note(text, boolean, text), public.idea_notes_for(text[]) to authenticated;
