/**
 * 이 태블릿에 반 코드만 기억해 둔다. 일기는 Supabase에 저장한다(src/server.ts).
 * 선생님이 태블릿마다 처음 한 번 넣으면, 다음부터는 묻지 않는다.
 */
const KEY = 'writing.classCode.v1'

export function loadClassCode() {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export function saveClassCode(code: string) {
  try {
    if (code) localStorage.setItem(KEY, code)
    else localStorage.removeItem(KEY)
  } catch {
    // 저장하지 못해도 이번에 연 동안은 쓸 수 있다.
  }
}
