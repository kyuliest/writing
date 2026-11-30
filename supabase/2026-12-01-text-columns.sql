-- 2026-12-01: 아이가 직접 쓴 장소(「어디서」의 기타), 친구 이름(「누구와」의 친구),
-- 「또 기억에 남는 일」을 저장하는 칸 추가
-- 이미 setup.sql을 실행한 Supabase에 실행한다. 여러 번 실행해도 괜찮다.
-- (처음 만드는 곳은 setup.sql만 실행하면 된다.)
-- Supabase 대시보드 → SQL Editor → 이 파일 내용을 모두 붙여 넣고 [Run].

alter table public.entries
  add column if not exists where_text text not null default ''
  check (char_length(where_text) <= 10);

alter table public.entries
  add column if not exists who_text text not null default ''
  check (char_length(who_text) <= 10);

alter table public.entries
  add column if not exists more_text text not null default ''
  check (char_length(more_text) <= 30);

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
