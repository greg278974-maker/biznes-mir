-- ЧЕРНОВИК, НЕ ПРОВЕРЕН НА БАЗЕ. Сначала накатить на тестовый проект Supabase, не на боевой.
-- Накатывать ТОЛЬКО вместе с новой версией клиента (src/net), иначе старый клиент перестанет работать.
-- Перед этим в Supabase: Authentication -> Sign In / Providers -> включить "Allow anonymous sign-ins" (желательно с CAPTCHA).

-- 0. Убрать мои тестовые строки аудита от 14 декабря
delete from public.moves where room = 'ZZAUD';
delete from public.rooms where code = 'ZZAUD';

-- 1. Колонки: владелец комнаты и автор хода берутся из JWT, подделать их нельзя.
-- Колонку host_token убираем сразу: секрет в таблице не нужен, а без права чтения на колонку любая запись строки падает (RETURNING *).
alter table public.rooms drop column if exists host_token;
alter table public.rooms add column if not exists host_uid uuid;
alter table public.moves add column if not exists uid uuid default auth.uid();
alter table public.moves alter column uid set default auth.uid();

-- 1б. Новый клиент не пишет host_token и updated_at: колонка host_token больше не обязательна, updated_at ставит база
alter table public.rooms alter column host_token drop not null;
alter table public.rooms alter column updated_at set default now();
create or replace function public.rooms_touch() returns trigger language plpgsql as $ begin new.updated_at = now(); return new; end $;
drop trigger if exists rooms_touch_t on public.rooms;
create trigger rooms_touch_t before update on public.rooms for each row execute function public.rooms_touch();

-- 2. Снести все прежние открытые политики
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' and tablename in ('rooms','moves') loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;
alter table public.rooms enable row level security;
alter table public.moves enable row level security;

-- 3. Права на уровне ролей: без сеанса (роль anon) нет ничего
revoke all on public.rooms from anon, authenticated;
revoke all on public.moves from anon, authenticated;
grant select (code, host_uid, state, seats, version, updated_at) on public.rooms to authenticated;
grant insert (code, host_uid, state, seats, version) on public.rooms to authenticated;
grant update (state, seats, version) on public.rooms to authenticated;
grant select, insert on public.moves to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 4. Политики
create policy rooms_read   on public.rooms for select to authenticated using (true);
create policy rooms_create on public.rooms for insert to authenticated with check (host_uid = auth.uid());
create policy rooms_update on public.rooms for update to authenticated using (host_uid = auth.uid()) with check (host_uid = auth.uid());
-- ход можно вставить только от своего имени в существующую комнату; читать ходы может автор и хозяин комнаты
create policy moves_insert on public.moves for insert to authenticated
  with check (uid = auth.uid() and exists (select 1 from public.rooms r where r.code = moves.room));
create policy moves_read on public.moves for select to authenticated
  using (uid = auth.uid() or exists (select 1 from public.rooms r where r.code = moves.room and r.host_uid = auth.uid()));

-- 5. Размер записей и частота ходов
alter table public.moves drop constraint if exists moves_action_size;
alter table public.moves add constraint moves_action_size check (octet_length(action::text) <= 4000);
alter table public.rooms drop constraint if exists rooms_state_size;
alter table public.rooms add constraint rooms_state_size check (octet_length(state::text) <= 1000000 and octet_length(seats::text) <= 20000);
create or replace function public.moves_rate() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.moves where uid = new.uid and created_at > now() - interval '10 seconds') >= 40 then
    raise exception 'too many moves';
  end if;
  return new;
end $$;
drop trigger if exists moves_rate_t on public.moves;
create trigger moves_rate_t before insert on public.moves for each row execute function public.moves_rate();

-- 6. Чистка старых комнат (нужно расширение pg_cron: Database -> Extensions -> pg_cron)
-- select cron.schedule('bm-clean', '*/30 * * * *', $$ delete from public.moves where created_at < now() - interval '24 hours'; delete from public.rooms where updated_at < now() - interval '24 hours' $$);

