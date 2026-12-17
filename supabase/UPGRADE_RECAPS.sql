-- Week recaps you choose to share with friends. Run once in the Supabase SQL editor.
-- Only numbers and up to three photo links are stored (no plan titles). Friends see a recap only if you shared it.

create table if not exists public.recaps (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  stats      jsonb not null default '{}'::jsonb check (char_length(stats::text) <= 600),
  photos     jsonb not null default '[]'::jsonb check (char_length(photos::text) <= 2000),
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);
alter table public.recaps enable row level security;
-- No direct table access: everything goes through the functions below.

create or replace function public.share_recap(p_week date, p_stats jsonb, p_photos jsonb)
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'signin'; end if;
  if p_week is null then return 'bad'; end if;
  if jsonb_typeof(coalesce(p_photos, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_photos, '[]'::jsonb)) > 3 then return 'bad'; end if;
  insert into public.recaps (user_id, week_start, stats, photos)
    values (auth.uid(), p_week, coalesce(p_stats, '{}'::jsonb), coalesce(p_photos, '[]'::jsonb))
    on conflict (user_id, week_start) do update set stats = excluded.stats, photos = excluded.photos;
  return 'ok';
end $$;

create or replace function public.unshare_recap(p_week date)
returns void language sql security definer set search_path = public as $$
  delete from public.recaps where user_id = auth.uid() and week_start = p_week;
$$;

-- Your shared recaps and your friends' shared recaps, newest week first.
create or replace function public.my_recaps(p_limit int default 40)
returns table (id uuid, user_id uuid, display_name text, username text, avatar text, week_start date, stats jsonb, photos jsonb, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = public as $$
  select r.id, r.user_id, p.display_name, p.username, p.avatar, r.week_start, r.stats, r.photos, r.created_at, (r.user_id = auth.uid())
  from public.recaps r join public.profiles p on p.id = r.user_id
  where auth.uid() is not null
    and (r.user_id = auth.uid()
         or (exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = r.user_id)
             and not public.is_blocked_between(auth.uid(), r.user_id)))
  order by r.week_start desc, r.created_at desc
  limit greatest(1, least(coalesce(p_limit, 40), 100));
$$;

revoke all on function public.share_recap(date, jsonb, jsonb), public.unshare_recap(date), public.my_recaps(int) from public, anon;
grant execute on function public.share_recap(date, jsonb, jsonb), public.unshare_recap(date), public.my_recaps(int) to authenticated;
