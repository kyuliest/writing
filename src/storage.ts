import type { Entry } from './diary.ts'

/**
 * 지금은 이 브라우저 안(localStorage)에만 저장한다.
 * 다른 기기와 나누거나 교사가 반 전체를 모아 보려면 Supabase로 옮겨야 한다(PLANNING.md 참고).
 */
const KEY = 'writing.entries.v1'

export type Entries = Record<string, Entry>

export function entryKey(number: number, date: string) {
  return `${number}|${date}`
}

export function loadEntries(): Entries {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Entries) : {}
  } catch {
    return {}
  }
}

/** 저장에 실패하면 false를 돌려준다. */
export function saveEntries(entries: Entries) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries))
    return true
  } catch {
    return false
  }
}
