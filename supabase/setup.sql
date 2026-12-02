-- 겪은 일 쓰기: Supabase에 처음 한 번 실행하는 SQL
-- Supabase 대시보드 → SQL Editor → 이 파일 내용을 모두 붙여 넣고 [Run].
-- 반 코드는 여기에 넣지 않는다. 반 코드는 set-class-code.sql로 따로 정한다.
--
-- 지키는 원칙
-- - 앱(누구나 볼 수 있는 공개 열쇠)은 표를 직접 읽거나 쓰지 못한다. 표는 RLS로 잠그고 정책을 만들지 않는다.
-- - 앱은 아래 함수(check_class_code, check_pin, list_entries, save_entry)만 부를 수 있다.
--   반 코드가 맞아야 하고, 일기를 읽고 쓰려면 그 번호의 비밀번호(4자리)도 맞아야 한다.
-- - 선생님은 Supabase 대시보드의 Table Editor → entries 표에서 반 전체 일기를 본다.

create extension if not exists pgcrypto with schema extensions;

-- 반 코드(해시만 저장). 한 행만 둔다.
create table if not exists public.class_code (
  id int primary key default 1 check (id = 1),
  code_hash text not null
);

-- 일기 한 편 = 한 행. 번호와 날짜가 같으면 다시 쓴 것으로 보고 덮어쓴다.
create table if not exists public.entries (
  number int not null check (number between 1 and 40),
  date date not null,
  when_id text not null,
  where_id text not null,
  where_text text not null default '' check (char_length(where_text) <= 10),
  who_id text not null,
  who_text text not null default '' check (char_length(who_text) <= 10),
  what text not null check (char_length(what) between 1 and 30),
  more_text text not null default '' check (char_length(more_text) <= 30),
  color text not null check (color in ('red', 'yellow', 'blue', 'green')),
  word text not null,
  why text not null default '' check (char_length(why) <= 20),
  sentence text not null,
  saved_at timestamptz not null default now(),
  primary key (number, date)
);

alter table public.class_code enable row level security;
alter table public.entries enable row level security;
revoke all on public.class_code, public.entries from anon, authenticated;

-- 반 코드가 맞는지
create or replace function public.check_class_code(p_code text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.class_code
    where code_hash = extensions.crypt(p_code, code_hash)
  );
$$;

revoke all on function public.check_class_code(text) from public, authenticated;
grant execute on function public.check_class_code(text) to anon;

-- 번호별 비밀번호. 선생님이 Table Editor에서 보고 고친다.
create table if not exists public.student_pins (
  number int primary key check (number between 1 and 40),
  pin text not null check (pin ~ '^[0-9]{4}$'),
  failed int not null default 0,
  locked_until timestamptz
);
alter table public.student_pins enable row level security;
revoke all on public.student_pins from anon, authenticated;

-- 1~20번에 처음 비밀번호를 넣는다(이미 있는 번호는 그대로 둔다).
insert into public.student_pins (number, pin)
select n, lpad(floor(random() * 10000)::int::text, 4, '0')
from generate_series(1, 20) as n
on conflict (number) do nothing;

-- 비밀번호가 맞고 잠겨 있지 않은지(서버 안에서만 쓴다. 앱은 부르지 못한다)
create or replace function public.pin_matches(p_number int, p_pin text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.student_pins
    where number = p_number
      and pin = p_pin
      and (locked_until is null or locked_until <= now())
  );
$$;

-- 앱이 비밀번호를 확인할 때 부른다. 'ok' | 'wrong' | 'locked' | 'no_pin'
-- 5번 틀리면 5분 동안 잠근다.
create or replace function public.check_pin(p_code text, p_number int, p_pin text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.student_pins%rowtype;
begin
  if not public.check_class_code(p_code) then
    raise exception 'wrong_class_code';
  end if;
  select * into r from public.student_pins where number = p_number for update;
  if not found then
    return 'no_pin';
  end if;
  if r.locked_until is not null and r.locked_until > now() then
    return 'locked';
  end if;
  if r.pin = p_pin then
    update public.student_pins set failed = 0, locked_until = null where number = p_number;
    return 'ok';
  end if;
  if r.failed + 1 >= 5 then
    update public.student_pins
      set failed = 0, locked_until = now() + interval '5 minutes'
      where number = p_number;
    return 'locked';
  end if;
  update public.student_pins set failed = r.failed + 1 where number = p_number;
  return 'wrong';
end;
$$;

-- 비밀번호 없이 일기를 불러오고 저장하던 예전 함수는 없앤다(이것이 남아 있으면 비밀번호를 건너뛸 수 있다).
drop function if exists public.list_entries(text, int);
drop function if exists public.save_entry(text, jsonb);

-- 한 번호의 일기를 모두 불러오기(반 코드 + 그 번호의 비밀번호)
create or replace function public.list_entries(p_code text, p_number int, p_pin text)
returns setof public.entries
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_class_code(p_code) then
    raise exception 'wrong_class_code';
  end if;
  if not public.pin_matches(p_number, p_pin) then
    raise exception 'wrong_pin';
  end if;
  return query
    select * from public.entries where number = p_number order by date;
end;
$$;

-- 일기 한 편 저장하기(반 코드 + 그 번호의 비밀번호). 번호는 p_number를 쓴다.
create or replace function public.save_entry(p_code text, p_number int, p_pin text, p_entry jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_class_code(p_code) then
    raise exception 'wrong_class_code';
  end if;
  if not public.pin_matches(p_number, p_pin) then
    raise exception 'wrong_pin';
  end if;
  insert into public.entries
    (number, date, when_id, where_id, where_text, who_id, who_text,
     what, more_text, color, word, why, sentence, saved_at)
  values (
    p_number,
    (p_entry->>'date')::date,
    p_entry->>'when',
    p_entry->>'where',
    coalesce(p_entry->>'whereText', ''),
    p_entry->>'who',
    coalesce(p_entry->>'whoText', ''),
    p_entry->>'what',
    coalesce(p_entry->>'more', ''),
    p_entry->>'color',
    p_entry->>'word',
    coalesce(p_entry->>'why', ''),
    p_entry->>'sentence',
    now()
  )
  on conflict (number, date) do update set
    when_id = excluded.when_id,
    where_id = excluded.where_id,
    where_text = excluded.where_text,
    who_id = excluded.who_id,
    who_text = excluded.who_text,
    what = excluded.what,
    more_text = excluded.more_text,
    color = excluded.color,
    word = excluded.word,
    why = excluded.why,
    sentence = excluded.sentence,
    saved_at = now();
end;
$$;

-- 앱(anon)이 부를 수 있는 함수만 연다. Supabase는 새 함수를 anon에게 기본으로 열어 두므로 하나씩 닫는다.
revoke all on function public.pin_matches(int, text) from public, anon, authenticated;
revoke all on function public.check_pin(text, int, text) from public, anon, authenticated;
revoke all on function public.list_entries(text, int, text) from public, anon, authenticated;
revoke all on function public.save_entry(text, int, text, jsonb) from public, anon, authenticated;
grant execute on function public.check_pin(text, int, text) to anon;
grant execute on function public.list_entries(text, int, text) to anon;
grant execute on function public.save_entry(text, int, text, jsonb) to anon;

-- Supabase가 바뀐 표와 함수를 바로 알아보게 한다.
notify pgrst, 'reload schema';
