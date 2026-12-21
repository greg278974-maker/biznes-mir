-- Этап 24: перехват хоста. ТОЛЬКО ЧЕРНОВИК: файл создан, но НЕ ПРИМЕНЁН ни к тестовой, ни к боевой базе.
--
-- Что делает.
--   Функция public.claim_host(p_code text) возвращает true, если вызывающий (auth.uid()) стал ведущим комнаты p_code
--   (или уже им был), и false во всех остальных случаях. Ведущий в комнате - тот, чей uid записан в rooms.host_uid;
--   политика rooms_update (sql/hardening.sql) пускает к строке только его. Передать host_uid иначе нельзя
--   (на колонку host_uid у роли authenticated нет права update), поэтому нужна функция security definer.
--
-- Условия (все проверяются внутри одной транзакции, строка комнаты заблокирована for update: при гонке двух гостей
-- выигрывает ровно один, второй увидит уже сменившийся host_uid и свежий updated_at и получит false):
--   1. Комната существует.
--   2. Если host_uid уже равен auth.uid(): true (повторный вызов безопасен).
--   3. Вызывающий сидит в списке мест этой комнаты. Клиент хранит места как seats = {"list":[{"name","uid","skin","avatar","total",...} | null, ...]},
--      uid - это auth.uid() в виде текста (src/net/seats.js: seatOf ищет x.uid === uid).
--   4. Хост молчит: rooms.updated_at старше 20 секунд. Это поле подходит: хост раз в 15 секунд (netBeatSec, src/net/timing.js)
--      делает update комнаты (src/ui/netui.js, netBeatStart; кроме того каждый снимок партии), а триггер rooms_touch_t
--      (hardening.sql) на каждом update ставит updated_at = now(). Запас между 15 и 20 секундами - 5 секунд.
--
-- Права: revoke from public и anon, execute только у authenticated (у вызывающего есть анонимный вход).
--
-- Порядок применения (ВРУЧНУЮ, в SQL editor Supabase):
--   1. Сначала ТЕСТОВАЯ база. Требуются уже применённые hardening.sql и lobby.sql (колонка updated_at, триггер rooms_touch_t, host_uid).
--   2. Проверить двумя анонимными сеансами: хост молчит > 20 с, гость вызывает select claim_host('КОД') -> true, второй вызов другим гостем -> false.
--   3. БОЕВАЯ база - только с явного разрешения владельца проекта. Клиент до применения функции работает как раньше:
--      rpc вернёт ошибку, гость продолжит ждать (плашка «Нет связи с создателем комнаты») и через 150 с увидит конец партии.

create or replace function public.claim_host(p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  r  public.rooms%rowtype;
  me uuid := auth.uid();
begin
  if me is null then
    return false;
  end if;

  -- 1. строка комнаты с блокировкой
  select * into r from public.rooms where code = p_code for update;
  if not found then
    return false;
  end if;

  -- 2. уже ведущий
  if r.host_uid = me then
    return true;
  end if;

  -- 3. вызывающий - человек на месте в списке мест (seats может быть json или jsonb)
  if not exists (
    select 1
    from jsonb_array_elements(coalesce(r.seats::jsonb -> 'list', '[]'::jsonb)) as e
    where jsonb_typeof(e) = 'object' and e ->> 'uid' = me::text
  ) then
    return false;
  end if;

  -- 4. ведущий молчит дольше 20 секунд
  if r.updated_at is null or r.updated_at > now() - interval '20 seconds' then
    return false;
  end if;

  -- 5. передача (триггер rooms_touch_t тоже поставит updated_at = now())
  update public.rooms set host_uid = me, updated_at = now() where code = p_code;
  return true;
end
$$;

revoke all on function public.claim_host(text) from public;
revoke all on function public.claim_host(text) from anon;
grant execute on function public.claim_host(text) to authenticated;
