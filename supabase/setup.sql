-- 겪은 일 쓰기: Supabase에 처음 한 번 실행하는 SQL
-- Supabase 대시보드 → SQL Editor → 이 파일 내용을 모두 붙여 넣고 [Run].
-- 반 코드는 여기에 넣지 않는다. 반 코드는 set-class-code.sql로 따로 정한다.
--
-- 지키는 원칙
-- - 앱(누구나 볼 수 있는 공개 열쇠)은 표를 직접 읽거나 쓰지 못한다. 표는 RLS로 잠그고 정책을 만들지 않는다.
-- - 앱은 아래 세 함수만 부를 수 있고, 함수는 반 코드가 맞을 때만 일한다.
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

-- 한 번호의 일기를 모두 불러오기
create or replace function public.list_entries(p_code text, p_number int)
returns setof public.entries
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_class_code(p_code) then
    raise exception 'wrong_class_code';
  end if;
  return query
    select * from public.entries where number = p_number order by date;
end;
$$;

-- 일기 한 편 저장하기(같은 번호·날짜면 덮어쓰기)
create or replace function public.save_entry(p_code text, p_entry jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_class_code(p_code) then
    raise exception 'wrong_class_code';
  end if;
  insert into public.entries
    (number, date, when_id, where_id, where_text, who_id, who_text,
     what, more_text, color, word, why, sentence, saved_at)
  values (
    (p_entry->>'number')::int,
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

revoke all on function public.check_class_code(text) from public;
revoke all on function public.list_entries(text, int) from public;
revoke all on function public.save_entry(text, jsonb) from public;
grant execute on function public.check_class_code(text) to anon;
grant execute on function public.list_entries(text, int) to anon;
grant execute on function public.save_entry(text, jsonb) to anon;
