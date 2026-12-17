-- Pinboards: shared boards you and friends pin photos, notes, ideas and stickers to.
-- Run once in the Supabase SQL editor. Needs UPGRADE_FEED.sql first (friends/contacts).
-- Only people on a board can see it. You can only add your own friends to a board.

create table if not exists public.boards (
  id         uuid primary key default gen_random_uuid(),
  title      text not null default 'New board' check (char_length(title) between 1 and 60),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.board_members (
  board_id uuid not null references public.boards(id) on delete cascade,
  user_id  uuid not null references auth.users(id) on delete cascade,
  primary key (board_id, user_id)
);
create table if not exists public.board_items (
  id         uuid primary key default gen_random_uuid(),
  board_id   uuid not null references public.boards(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  type       text not null check (type in ('photo','note','idea','sticker','text')),
  content    jsonb not null default '{}'::jsonb check (octet_length(content::text) <= 1500),
  x          real not null default 20,
  y          real not null default 20,
  rot        real not null default 0,
  paper      text not null default '' check (char_length(paper) <= 12),
  created_at timestamptz not null default now()
);
create index if not exists board_items_board_idx on public.board_items (board_id, created_at);
create index if not exists board_members_user_idx on public.board_members (user_id);
alter table public.boards enable row level security;
alter table public.board_members enable row level security;
alter table public.board_items enable row level security;
-- No direct table access: everything goes through the functions below.

create or replace function public.in_board(p_board uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (select 1 from public.board_members m where m.board_id = p_board and m.user_id = auth.uid());
$$;

create or replace function public.is_friend_ok(p_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (select 1 from public.contacts c where c.owner_id = auth.uid() and c.linked_user_id = p_other)
         and not public.is_blocked_between(auth.uid(), p_other);
$$;

create or replace function public.create_board(p_title text, p_members uuid[] default '{}')
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; m uuid;
begin
  if auth.uid() is null then return null; end if;
  insert into public.boards (title, created_by)
    values (coalesce(nullif(left(trim(coalesce(p_title, '')), 60), ''), 'New board'), auth.uid()) returning id into v_id;
  insert into public.board_members (board_id, user_id) values (v_id, auth.uid());
  foreach m in array coalesce(p_members, '{}'::uuid[]) loop
    if m is not null and m <> auth.uid() and public.is_friend_ok(m) then
      insert into public.board_members (board_id, user_id) values (v_id, m) on conflict do nothing;
    end if;
  end loop;
  return v_id;
end $$;

create or replace function public.add_board_member(p_board uuid, p_friend uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.in_board(p_board) or not public.is_friend_ok(p_friend) then return false; end if;
  insert into public.board_members (board_id, user_id) values (p_board, p_friend) on conflict do nothing;
  return true;
end $$;

create or replace function public.rename_board(p_board uuid, p_title text)
returns void language sql security definer set search_path = public as $$
  update public.boards set title = coalesce(nullif(left(trim(coalesce(p_title, '')), 60), ''), title)
  where id = p_board and public.in_board(p_board);
$$;

create or replace function public.leave_board(p_board uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.board_members where board_id = p_board and user_id = auth.uid();
  if not exists (select 1 from public.board_members where board_id = p_board) then
    delete from public.boards where id = p_board;
  end if;
end $$;

create or replace function public.my_boards()
returns table (id uuid, title text, created_by uuid, members jsonb, preview jsonb, items int)
language sql stable security definer set search_path = public as $$
  select b.id, b.title, b.created_by,
    (select coalesce(jsonb_agg(jsonb_build_object('user_id', p.id, 'name', p.display_name)), '[]'::jsonb)
       from public.board_members m join public.profiles p on p.id = m.user_id where m.board_id = b.id),
    (select coalesce(jsonb_agg(jsonb_build_object('type', t.type, 'content', t.content, 'paper', t.paper)), '[]'::jsonb)
       from (select i.type, i.content, i.paper from public.board_items i where i.board_id = b.id order by i.created_at desc limit 4) t),
    (select count(*)::int from public.board_items i where i.board_id = b.id)
  from public.boards b
  where auth.uid() is not null and exists (select 1 from public.board_members me where me.board_id = b.id and me.user_id = auth.uid())
  order by b.created_at desc
  limit 60;
$$;

create or replace function public.board_items_for(p_board uuid)
returns table (id uuid, user_id uuid, display_name text, type text, content jsonb, x real, y real, rot real, paper text, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = public as $$
  select i.id, i.user_id, p.display_name, i.type, i.content, i.x, i.y, i.rot, i.paper, i.created_at, (i.user_id = auth.uid())
  from public.board_items i join public.profiles p on p.id = i.user_id
  where public.in_board(p_board) and i.board_id = p_board
  order by i.created_at asc
  limit 400;
$$;

create or replace function public.board_members_for(p_board uuid)
returns table (user_id uuid, display_name text)
language sql stable security definer set search_path = public as $$
  select m.user_id, p.display_name from public.board_members m join public.profiles p on p.id = m.user_id
  where public.in_board(p_board) and m.board_id = p_board;
$$;

create or replace function public.add_board_item(p_board uuid, p_type text, p_content jsonb, p_x real default 20, p_y real default 20, p_rot real default 0, p_paper text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.in_board(p_board) or p_type not in ('photo','note','idea','sticker','text') then return null; end if;
  if (select count(*) from public.board_items where board_id = p_board) >= 300 then return null; end if;
  insert into public.board_items (board_id, user_id, type, content, x, y, rot, paper)
    values (p_board, auth.uid(), p_type, coalesce(p_content, '{}'::jsonb),
            greatest(-40, least(coalesce(p_x, 20), 420)), greatest(0, least(coalesce(p_y, 20), 5000)),
            greatest(-25, least(coalesce(p_rot, 0), 25)), left(coalesce(p_paper, ''), 12))
    returning id into v_id;
  return v_id;
end $$;

create or replace function public.move_board_item(p_id uuid, p_x real, p_y real)
returns void language sql security definer set search_path = public as $$
  update public.board_items set x = greatest(-40, least(coalesce(p_x, x), 420)), y = greatest(0, least(coalesce(p_y, y), 5000))
  where id = p_id and public.in_board(board_id);
$$;

create or replace function public.update_board_item(p_id uuid, p_content jsonb, p_paper text)
returns void language sql security definer set search_path = public as $$
  update public.board_items set content = coalesce(p_content, content), paper = left(coalesce(p_paper, paper), 12)
  where id = p_id and public.in_board(board_id);
$$;

create or replace function public.delete_board_item(p_id uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.board_items i where i.id = p_id and public.in_board(i.board_id)
    and (i.user_id = auth.uid() or exists (select 1 from public.boards b where b.id = i.board_id and b.created_by = auth.uid()));
$$;

revoke all on function public.in_board(uuid), public.is_friend_ok(uuid), public.create_board(text, uuid[]), public.add_board_member(uuid, uuid), public.rename_board(uuid, text), public.leave_board(uuid),
  public.my_boards(), public.board_items_for(uuid), public.board_members_for(uuid), public.add_board_item(uuid, text, jsonb, real, real, real, text), public.move_board_item(uuid, real, real),
  public.update_board_item(uuid, jsonb, text), public.delete_board_item(uuid) from public, anon;
grant execute on function public.in_board(uuid), public.is_friend_ok(uuid), public.create_board(text, uuid[]), public.add_board_member(uuid, uuid), public.rename_board(uuid, text), public.leave_board(uuid),
  public.my_boards(), public.board_items_for(uuid), public.board_members_for(uuid), public.add_board_item(uuid, text, jsonb, real, real, real, text), public.move_board_item(uuid, real, real),
  public.update_board_item(uuid, jsonb, text), public.delete_board_item(uuid) to authenticated;
