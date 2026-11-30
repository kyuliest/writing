-- 반 코드 정하기(바꿀 때도 같은 SQL)
-- 1. 아래 '여기에_반_코드'를 선생님이 정한 코드로 바꾼다. 따옴표는 남긴다.
-- 2. Supabase SQL Editor에 붙여 넣고 [Run].
-- 3. 이 파일에는 진짜 코드를 저장하지 않는다(GitHub에 올라가면 누구나 본다).
--
-- 코드는 8글자 이상, 숫자와 글자를 섞어 정한다. 예처럼 쉬운 말은 피한다.
-- 바꾸면 모든 태블릿에서 새 코드를 다시 넣어야 한다.

insert into public.class_code (id, code_hash)
values (1, extensions.crypt('여기에_반_코드', extensions.gen_salt('bf')))
on conflict (id) do update set code_hash = excluded.code_hash;
