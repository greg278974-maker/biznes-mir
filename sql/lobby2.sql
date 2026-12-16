-- Этап 17: список открытых комнат и счётчик игроков. НЕ выполнять на боевой базе: сначала применить на тестовой.
-- Запускать после sql/lobby.sql (колонки is_public, started, free_seats и триггер updated_at).
-- Пока файл не применён, клиент прячет список и строку «Сейчас играют» (функции отвечают ошибкой, это штатно).

-- 1. Сколько людей сидит за столом комнаты. Хозяин пишет число вместе с free_seats (сигнал раз в 15 секунд и при каждом снимке).
--    Боты и места, перешедшие к ботам, в число не входят.
alter table public.rooms add column if not exists humans int4 not null default 0;
grant select (humans) on public.rooms to authenticated;
grant insert (humans) on public.rooms to authenticated;
grant update (humans) on public.rooms to authenticated;

-- 2. Список открытых комнат: публичные, партия не началась, есть свободные места, хозяин подавал сигнал за последние 45 секунд.
--    Не больше 10. seconds_left: сколько секунд до старта по таймеру заполнения (seats.deadline хранит миллисекунды, время хозяина).
create or replace function public.list_public_rooms()
returns table(code text, humans int, free_seats int, seconds_left int)
language sql security definer set search_path = public stable as $$
  select r.code,
         r.humans,
         r.free_seats,
         greatest(0, ceil(coalesce((r.seats->>'deadline')::numeric, 0) / 1000.0 - extract(epoch from now())))::int
  from public.rooms r
  where r.is_public and not r.started and r.free_seats > 0 and r.updated_at > now() - interval '45 seconds'
  order by r.free_seats asc, r.updated_at desc
  limit 10
$$;
revoke all on function public.list_public_rooms() from public;
grant execute on function public.list_public_rooms() to authenticated;

-- 3. Сколько людей играет сейчас: сумма humans по комнатам со свежим сигналом за 45 секунд (публичные и закрытые, начатые и нет).
create or replace function public.online_players()
returns int
language sql security definer set search_path = public stable as $$
  select coalesce(sum(humans), 0)::int from public.rooms where updated_at > now() - interval '45 seconds'
$$;
revoke all on function public.online_players() from public;
grant execute on function public.online_players() to authenticated;

-- 4. Заметки.
--    Гости раз в 15 секунд кладут в таблицу moves строку {"t":"ping"} (сигнал «я здесь», по нему хозяин заменяет ушедшего ботом).
--    Такие строки можно чистить вместе с остальными ходами завершённых комнат; отдельной политики не нужно.
