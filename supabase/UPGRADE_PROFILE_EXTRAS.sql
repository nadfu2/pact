-- Profile prompts and favourites ("A perfect Sunday", "I am always up for", favourites tiles).
-- Run once in the Supabase SQL editor. Needs UPGRADE_FEED.sql first (friends/contacts).
-- Only you and your friends can see these.

create table if not exists public.profile_extras (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  prompts    jsonb not null default '{}'::jsonb,
  favs       jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.profile_extras enable row level security;
-- No direct table access: everything goes through the functions below.

create or replace function public.set_profile_extras(p_prompts jsonb, p_favs jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare v_sunday text; v_upfor text; v_favs jsonb := '[]'::jsonb; f jsonb; n int := 0;
begin
  if auth.uid() is null then return; end if;
  v_sunday := left(trim(coalesce(p_prompts->>'sunday', '')), 120);
  v_upfor  := left(trim(coalesce(p_prompts->>'upfor', '')), 120);
  if jsonb_typeof(coalesce(p_favs, '[]'::jsonb)) = 'array' then
    for f in select * from jsonb_array_elements(p_favs) loop
      exit when n >= 3;
      if char_length(trim(coalesce(f->>'title', ''))) > 0 then
        v_favs := v_favs || jsonb_build_array(jsonb_build_object('title', left(trim(f->>'title'), 40), 'sub', left(trim(coalesce(f->>'sub', '')), 30)));
        n := n + 1;
      end if;
    end loop;
  end if;
  insert into public.profile_extras (user_id, prompts, favs)
    values (auth.uid(), jsonb_build_object('sunday', v_sunday, 'upfor', v_upfor), v_favs)
  on conflict (user_id) do update set prompts = excluded.prompts, favs = excluded.favs, updated_at = now();
end $$;

create or replace function public.profile_extras_for(p_user uuid)
returns table (prompts jsonb, favs jsonb)
language sql stable security definer set search_path = public as $$
  select e.prompts, e.favs from public.profile_extras e
  where auth.uid() is not null and e.user_id = p_user
    and (e.user_id = auth.uid()
         or (exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = e.user_id)
             and not public.is_blocked_between(auth.uid(), e.user_id)));
$$;

revoke all on function public.set_profile_extras(jsonb, jsonb), public.profile_extras_for(uuid) from public, anon;
grant execute on function public.set_profile_extras(jsonb, jsonb), public.profile_extras_for(uuid) to authenticated;
