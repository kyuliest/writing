-- 2026-12-02: 학생마다 숫자 4자리 비밀번호
-- 이미 setup.sql을 실행한 Supabase에 한 번 실행한다. 여러 번 실행해도 괜찮다.
-- (처음 만드는 곳은 setup.sql만 실행하면 된다. setup.sql에도 같은 내용이 들어 있다.)
-- Supabase 대시보드 → SQL Editor → 이 파일 내용을 모두 붙여 넣고 [Run].
--
-- 선생님이 할 일: Table Editor → student_pins 표에서 번호별 비밀번호(pin)를 보고 고친다.
-- - 처음 실행하면 1~20번에 아무렇게나 정한 4자리 비밀번호가 들어간다. 그대로 써도, 고쳐도 된다.
-- - 5번 틀리면 그 번호가 5분 동안 잠긴다(locked_until). 바로 풀려면 locked_until 칸을 비운다(NULL).
--
-- 지키는 원칙: 앱은 이 표를 직접 읽지 못한다. 비밀번호가 맞는지는 서버 함수(check_pin)만 알려 준다.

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
