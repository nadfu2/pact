-- More things to pin on boards: plans, checklists, links and countdowns.
-- Run once in the Supabase SQL editor, after UPGRADE_BOARDS.sql.

do $$
declare c text;
begin
  for c in select conname from pg_constraint where conrelid = 'public.board_items'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%type%in%' loop
    execute format('alter table public.board_items drop constraint %I', c);
  end loop;
end $$;
alter table public.board_items add constraint board_items_type_check check (type in ('photo','note','idea','sticker','text','plan','list','link','countdown'));

create or replace function public.add_board_item(p_board uuid, p_type text, p_content jsonb, p_x real default 20, p_y real default 20, p_rot real default 0, p_paper text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.in_board(p_board) or p_type not in ('photo','note','idea','sticker','text','plan','list','link','countdown') then return null; end if;
  if (select count(*) from public.board_items where board_id = p_board) >= 300 then return null; end if;
  insert into public.board_items (board_id, user_id, type, content, x, y, rot, paper)
    values (p_board, auth.uid(), p_type, coalesce(p_content, '{}'::jsonb),
            greatest(-40, least(coalesce(p_x, 20), 420)), greatest(0, least(coalesce(p_y, 20), 5000)),
            greatest(-25, least(coalesce(p_rot, 0), 25)), left(coalesce(p_paper, ''), 12))
    returning id into v_id;
  return v_id;
end $$;
revoke all on function public.add_board_item(uuid, text, jsonb, real, real, real, text) from public, anon;
grant execute on function public.add_board_item(uuid, text, jsonb, real, real, real, text) to authenticated;
