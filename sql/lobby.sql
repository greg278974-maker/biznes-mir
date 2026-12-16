-- Этап 15: публичные комнаты и быстрый поиск. НЕ выполнять на боевой базе: сначала применить на тестовой.
-- Запускать после sql/hardening.sql (колонки и политики rooms из него).

-- 1. Колонки публичной комнаты. Обычные комнаты (по коду, «С друзьями») остаются как были: is_public=false.
alter table public.rooms add column if not exists is_public  boolean not null default false;
alter table public.rooms add column if not exists started    boolean not null default false;
alter table public.rooms add column if not exists free_seats int4    not null default 0;

-- Права на колонки (hardening.sql выдаёт права только по списку колонок, новые нужно добавить)
grant select (is_public, started, free_seats)         on public.rooms to authenticated;
grant insert (is_public, started, free_seats)         on public.rooms to authenticated;
grant update (is_public, started, free_seats, seats)  on public.rooms to authenticated;

-- 2. updated_at: клиент его не пишет. hardening.sql уже ставит default now() и триггер rooms_touch_t;
--    здесь то же самое повторено, чтобы файл работал и сам по себе (create or replace и drop if exists безопасны при повторе).
--    Хозяин комнаты раз в 15 секунд делает update (сигнал «я жив»), триггер каждый раз сдвигает updated_at.
alter table public.rooms alter column updated_at set default now();
create or replace function public.rooms_touch() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists rooms_touch_t on public.rooms;
create trigger rooms_touch_t before update on public.rooms for each row execute function public.rooms_touch();

-- 3. Поиск открытой комнаты: публичная, партия не началась, есть свободное место, хозяин подавал сигнал за последние 45 секунд.
--    Сначала почти заполненные (меньше свободных мест), потом самые свежие. security definer: клиент получает только код.
create or replace function public.find_public_room() returns text
language sql security definer set search_path = public stable as $$
  select code from public.rooms
  where is_public and not started and free_seats > 0 and updated_at > now() - interval '45 seconds'
  order by free_seats asc, updated_at desc
  limit 1
$$;
revoke all on function public.find_public_room() from public;
grant execute on function public.find_public_room() to authenticated;

-- 4. ПРИНЯТОЕ РЕШЕНИЕ: политика rooms_read остаётся using (true).
--    В комнатах лежит только состояние настольной игры (имена за столом, ходы, деньги), ничего личного и никаких секретов,
--    а гостям нужно realtime-чтение строки комнаты по коду. Закрывать чтение не нужно; список публичных комнат при этом
--    наружу не отдаётся (только один код через find_public_room), перебор четырёхсимвольных кодов возможен и раньше.
