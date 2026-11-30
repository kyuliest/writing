import { createClient } from '@supabase/supabase-js'
import type { Entry, MoodColor } from './diary.ts'

/**
 * Supabase에 일기를 저장하고 불러온다.
 * 앱은 표를 직접 열지 못하고, 반 코드를 확인하는 서버 함수(supabase/setup.sql)만 부른다.
 * 주소와 공개 열쇠는 .env.local(내 컴퓨터)과 Cloudflare 빌드 변수에 넣는다.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const serverReady = Boolean(url && key)

const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null

/** 반 코드가 맞지 않을 때 던지는 오류. 화면은 이것을 보고 반 코드 넣기로 돌아간다. */
export class WrongClassCodeError extends Error {}

function client() {
  if (!supabase) throw new Error('Supabase 주소와 열쇠가 설정되지 않았습니다.')
  return supabase
}

function fail(error: { message: string }): never {
  if (error.message.includes('wrong_class_code')) throw new WrongClassCodeError()
  throw new Error(error.message)
}

export async function checkClassCode(code: string) {
  const { data, error } = await client().rpc('check_class_code', { p_code: code })
  if (error) fail(error)
  return data === true
}

type Row = {
  number: number
  date: string
  when_id: string
  where_id: string
  /** supabase/2026-12-01-text-columns.sql을 실행하기 전에는 없다. */
  where_text?: string
  who_id: string
  /** supabase/2026-12-01-text-columns.sql을 실행하기 전에는 없다. */
  who_text?: string
  what: string
  /** supabase/2026-12-01-text-columns.sql을 실행하기 전에는 없다. */
  more_text?: string
  color: MoodColor
  word: string
  why: string
  sentence: string
  saved_at: string
}

/** 한 번호의 일기를 날짜별로 돌려준다. */
export async function listEntries(code: string, number: number) {
  const { data, error } = await client().rpc('list_entries', { p_code: code, p_number: number })
  if (error) fail(error)
  const byDate: Record<string, Entry> = {}
  for (const r of (data ?? []) as Row[]) {
    byDate[r.date] = {
      date: r.date,
      number: r.number,
      when: r.when_id,
      where: r.where_id,
      whereText: r.where_text ?? '',
      who: r.who_id,
      whoText: r.who_text ?? '',
      what: r.what,
      more: r.more_text ?? '',
      color: r.color,
      word: r.word,
      why: r.why,
      sentence: r.sentence,
      savedAt: r.saved_at,
    }
  }
  return byDate
}

export async function saveEntry(code: string, entry: Entry) {
  const { error } = await client().rpc('save_entry', { p_code: code, p_entry: entry })
  if (error) fail(error)
}
