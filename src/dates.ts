export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

/** 2026-11-30 처럼 그 기기의 날짜 기준으로 바꾼다. */
export function toISO(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function todayISO() {
  return toISO(new Date())
}

export function parseISO(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 11월 30일 월요일 */
export function koreanDate(s: string) {
  const d = parseISO(s)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`
}
