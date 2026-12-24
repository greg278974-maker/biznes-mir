-- Статистика игры и админка (страница admin/). Выполнять в SQL editor Supabase, файл можно запускать повторно.
-- Кого пускать в админку, задаётся отдельно: строка в stat.admins (см. конец файла). Адреса и пароли сюда не писать, репозиторий публичный.
--
-- Устройство: таблицы лежат в схеме stat, которой нет в API, прав на неё у игроков нет.
--   stat_put(p)    вызывает игра с публичным ключом: только записать, прочитать ничего нельзя;
--   stat_admin(n)  отдаёт сводку за n дней и отвечает только тем, кто есть в stat.admins.
-- Имён, почты и IP здесь нет: vid это случайный номер браузера.

create schema if not exists stat;
revoke all on schema stat from public, anon, authenticated;

-- заход: одна строка на открытие страницы
create table if not exists stat.visits(
  sid uuid primary key, vid uuid not null, at timestamptz not null default now(), last_at timestamptz not null default now(),
  sec int not null default 0, page text not null default 'game', device text, src text, lang text, ver text);
create index if not exists visits_at on stat.visits(at);
create index if not exists visits_vid on stat.visits(vid, at);

-- партия: одна строка на партию и браузер (в сетевой партии строк столько, сколько людей)
create table if not exists stat.games(
  gid text not null, vid uuid not null, sid uuid, at timestamptz not null default now(), last_at timestamptz not null default now(),
  mode text not null, lim int not null, humans int not null, bots int not null, crisis boolean, league int, device text,
  round int not null default 1, status text not null default 'playing', won text, place int, sec int not null default 0,
  primary key (gid, vid));
create index if not exists games_at on stat.games(at);
create index if not exists games_vid on stat.games(vid, at);

create table if not exists stat.errors(
  id bigint generated always as identity primary key, at timestamptz not null default now(),
  vid uuid not null, sid uuid, msg text not null, src text, device text, ver text);
create index if not exists errors_at on stat.errors(at);
create index if not exists errors_vid on stat.errors(vid, at);

-- покупки: заложено до магазина. Пишет только сервер оплаты (service_role), игра сюда писать не может.
create table if not exists stat.purchases(
  id text primary key, at timestamptz not null default now(), vid uuid, item text not null,
  amount numeric(12,2) not null, currency text not null, status text not null default 'paid', provider text);
create index if not exists purchases_at on stat.purchases(at);

create table if not exists stat.admins(uid uuid primary key);

alter table stat.visits enable row level security;
alter table stat.games enable row level security;
alter table stat.errors enable row level security;
alter table stat.purchases enable row level security;
alter table stat.admins enable row level security;
revoke all on all tables in schema stat from public, anon, authenticated;

-- целое из текста в заданных пределах; мусор превращается в null
create or replace function stat.int_in(v text, lo int, hi int) returns int
language sql immutable set search_path = '' as $$
  select case when v ~ '^-?[0-9]{1,9}$' then greatest(lo, least(hi, v::int)) end
$$;

create or replace function public.stat_put(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v uuid; s uuid; g text; st text; dev text;
begin
  if p is null or octet_length(p::text) > 2000 then return; end if;
  if coalesce(p->>'vid','') !~ '^[0-9a-f-]{36}$' or coalesce(p->>'sid','') !~ '^[0-9a-f-]{36}$' then return; end if;
  v := (p->>'vid')::uuid; s := (p->>'sid')::uuid;
  dev := case when p->>'device' in ('phone','tablet','pc') then p->>'device' end;

  if p->>'k' = 'visit' then
    update stat.visits set last_at = now(), sec = greatest(sec, coalesce(stat.int_in(p->>'sec',0,86400),0)) where sid = s and vid = v;
    if found then return; end if;
    -- защита от накрутки: не больше 60 заходов в час с браузера и 2000 в минуту на всю игру
    if (select count(*) from stat.visits where vid = v and at > now() - interval '1 hour') >= 60
      or (select count(*) from stat.visits where at > now() - interval '1 minute') >= 2000 then return; end if;
    insert into stat.visits(sid,vid,sec,page,device,src,lang,ver) values (s, v, coalesce(stat.int_in(p->>'sec',0,86400),0),
      case when p->>'page' = 'landing' then 'landing' else 'game' end, dev, left(p->>'src',80), left(p->>'lang',10), left(p->>'ver',40))
    on conflict do nothing;

  elsif p->>'k' = 'game' then
    g := p->>'gid';
    if coalesce(g,'') !~ '^[a-z0-9]{6,24}$' then return; end if;
    st := case when p->>'status' in ('playing','finish','ended','surrender','bust') then p->>'status' else 'playing' end;
    -- круг только растёт, законченная партия снова начатой не становится
    update stat.games set last_at = now(), round = greatest(round, coalesce(stat.int_in(p->>'round',1,999),1)),
      sec = greatest(sec, coalesce(stat.int_in(p->>'sec',0,86400),0)),
      status = case when status = 'playing' or status = 'bust' and st in ('finish','ended') then st else status end,
      won = coalesce(won, case when st <> 'playing' and p->>'won' in ('human','bot') then p->>'won' end),
      place = coalesce(place, case when st <> 'playing' then stat.int_in(p->>'place',1,6) end)
      where gid = g and vid = v;
    if found then return; end if;
    if (select count(*) from stat.games where vid = v and at > now() - interval '1 hour') >= 40
      or (select count(*) from stat.games where at > now() - interval '1 minute') >= 2000 then return; end if;
    insert into stat.games(gid,vid,sid,mode,lim,humans,bots,crisis,league,device,round,status,won,place,sec) values (g, v, s,
      case when p->>'mode' in ('bot','hot','online_host','online_guest') then p->>'mode' else 'bot' end,
      coalesce(stat.int_in(p->>'lim',-1,99),0), coalesce(stat.int_in(p->>'humans',0,6),1), coalesce(stat.int_in(p->>'bots',0,6),0),
      p->>'crisis' = 'true', stat.int_in(p->>'league',0,20), dev, coalesce(stat.int_in(p->>'round',1,999),1), st,
      case when st <> 'playing' and p->>'won' in ('human','bot') then p->>'won' end,
      case when st <> 'playing' then stat.int_in(p->>'place',1,6) end, coalesce(stat.int_in(p->>'sec',0,86400),0))
    on conflict do nothing;

  elsif p->>'k' = 'error' then
    if coalesce(p->>'msg','') = '' then return; end if;
    if (select count(*) from stat.errors where vid = v and at > now() - interval '1 hour') >= 20
      or (select count(*) from stat.errors where at > now() - interval '1 minute') >= 300 then return; end if;
    insert into stat.errors(vid,sid,msg,src,device,ver) values (v, s, left(p->>'msg',300), left(p->>'src',160), dev, left(p->>'ver',40));
  end if;
end $$;
revoke all on function public.stat_put(jsonb) from public;
grant execute on function public.stat_put(jsonb) to anon, authenticated;

-- «бросил»: партия не закончена, и от неё 30 минут ничего не приходило
create or replace function public.stat_admin(p_days int default 7) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  tz constant text := 'Asia/Qyzylorda';
  d0 date; t0 timestamptz; today date := (now() at time zone tz)::date; res jsonb;
begin
  if auth.uid() is null or not exists (select 1 from stat.admins a where a.uid = auth.uid()) then
    raise exception 'no access' using errcode = '42501';
  end if;
  d0 := today - (greatest(1, least(coalesce(p_days,7), 365)) - 1);
  t0 := d0::timestamp at time zone tz;
  with
  vi as (select *, (at at time zone tz)::date as d from stat.visits where at >= t0 and page = 'game'),
  ga as (select *, (at at time zone tz)::date as d, status = 'playing' and last_at < now() - interval '30 minutes' as gone
         from stat.games where at >= t0),
  -- сама партия: гости сетевой игры не считаются второй раз
  gm as (select distinct on (gid) * from ga order by gid, (status <> 'finish'), (mode = 'online_guest'), at),
  pl as (select vid, count(*) as n, max(round) as r, bool_or(status in ('finish','bust')) as fin from ga group by vid),
  days as (select x::date as d from generate_series(d0::timestamp, today::timestamp, interval '1 day') x)
  select jsonb_build_object(
    'at', now(), 'from', d0, 'to', today,
    'now', (select count(distinct vid) from (select vid from stat.visits where last_at > now() - interval '5 minutes' and page = 'game'
            union all select vid from stat.games where last_at > now() - interval '5 minutes') q),
    'visitors', (select count(distinct vid) from vi),
    'landing', (select count(distinct vid) from stat.visits where at >= t0 and page = 'landing'),
    'visits', (select count(*) from vi),
    'games', (select count(*) from gm),
    'finished', (select count(*) from gm where status = 'finish'),
    'going', (select count(*) from gm where status = 'playing' and not gone),
    'med_sec', (select percentile_cont(0.5) within group (order by sec)::int from gm where status = 'finish'),
    'days', (select jsonb_agg(jsonb_build_object('d', d.d,
        'people', (select count(distinct vid) from vi where vi.d = d.d),
        'games', (select count(*) from gm where gm.d = d.d),
        'finished', (select count(*) from gm where gm.d = d.d and status = 'finish')) order by d.d) from days d),
    'funnel', jsonb_build_object('came', (select count(*) from (select vid from vi union select vid from ga) q),
        'started', (select count(*) from pl), 'r3', (select count(*) from pl where r >= 3 or fin),
        'finished', (select count(*) from pl where fin), 'again', (select count(*) from pl where n > 1)),
    'back', (select jsonb_build_object('base', count(*), 'came', count(*) filter (where exists (
          select 1 from stat.visits v2 where v2.vid = f.vid and v2.page = 'game' and (v2.at at time zone tz)::date = f.d + 1)))
        from (select vid, min((at at time zone tz)::date) as d from stat.visits where page = 'game' group by vid) f where f.d >= d0 and f.d < today),
    'quit', (select coalesce(jsonb_agg(jsonb_build_object('round', round, 'left', l, 'surrender', s) order by round), '[]') from (
        select round, count(*) filter (where gone) as l, count(*) filter (where status in ('surrender','ended')) as s
        from ga where gone or status in ('surrender','ended') group by round) q),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'people', n, 'started', st, 'finished', f) order by n desc), '[]') from (
        select coalesce(vi.device,'?') as k, count(distinct vi.vid) as n, count(distinct pl.vid) as st, count(distinct pl.vid) filter (where pl.fin) as f
        from vi left join pl using (vid) group by 1) q),
    'modes', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'games', n, 'finished', f) order by n desc), '[]') from (
        select case when mode like 'online%' then 'online' else mode end as k, count(*) as n, count(*) filter (where status = 'finish') as f from gm group by 1) q),
    'lens', (select coalesce(jsonb_agg(jsonb_build_object('k', lim, 'games', n, 'finished', f, 'sec', sec) order by n desc), '[]') from (
        select lim, count(*) as n, count(*) filter (where status = 'finish') as f,
          percentile_cont(0.5) within group (order by sec) filter (where status = 'finish')::int as sec from gm group by 1) q),
    -- «поровну»: какой была бы доля побед людей, если бы все за столом играли одинаково
    'wins', (select jsonb_build_object('human', count(*) filter (where won = 'human'), 'bot', count(*) filter (where won = 'bot'),
        'fair', avg(humans::numeric / nullif(humans + bots, 0))) from gm where status = 'finish' and won is not null and bots > 0 and humans > 0),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'people', n) order by n desc), '[]') from (
        select coalesce(nullif(src,''),'напрямую') as k, count(distinct vid) as n from vi group by 1 order by 2 desc limit 12) q),
    'errors', (select coalesce(jsonb_agg(jsonb_build_object('msg', msg, 'src', src, 'n', n, 'people', pp, 'last', l, 'dev', dv) order by pp desc, n desc), '[]') from (
        select msg, src, count(*) as n, count(distinct vid) as pp, max(at) as l, string_agg(distinct device, ',') as dv
        from stat.errors where at >= t0 group by 1, 2 order by 4 desc, 3 desc limit 30) q),
    'errors_people', (select count(distinct vid) from stat.errors where at >= t0),
    'buys', jsonb_build_object(
        'sum', (select coalesce(jsonb_agg(jsonb_build_object('cur', currency, 'sum', s, 'n', n)), '[]') from (
          select currency, sum(amount) as s, count(*) as n from stat.purchases where at >= t0 and status = 'paid' group by 1) q),
        'last', (select coalesce(jsonb_agg(jsonb_build_object('at', at, 'item', item, 'amount', amount, 'cur', currency, 'status', status) order by at desc), '[]')
          from (select * from stat.purchases where at >= t0 order by at desc limit 30) q))
  ) into res;
  return res;
end $$;
revoke all on function public.stat_admin(int) from public, anon;
grant execute on function public.stat_admin(int) to authenticated;

-- Допуск в админку: Authentication -> Users -> Add user (почта и пароль), затем один раз
--   insert into stat.admins select id from auth.users where email = 'ПОЧТА' on conflict do nothing;
