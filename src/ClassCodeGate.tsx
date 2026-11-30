import { useState, type FormEvent } from 'react'
import { checkClassCode, serverReady } from './server.ts'

type Props = {
  /** 반 코드가 맞지 않아 돌아왔을 때 보여 줄 안내 */
  notice?: string
  onSaved: (code: string) => void
}

/** 선생님용. 이 태블릿에 반 코드가 없을 때 번호 화면 대신 나온다. */
export default function ClassCodeGate({ notice, onSaved }: Props) {
  const [code, setCode] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    const c = code.trim()
    if (!c) {
      setError('반 코드를 넣어 주세요.')
      return
    }
    setChecking(true)
    setError('')
    try {
      if (await checkClassCode(c)) onSaved(c)
      else setError('반 코드가 맞지 않습니다. 다시 넣어 주세요.')
    } catch {
      setError('반 코드를 확인하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-6 p-6">
      <header>
        <h1 className="text-3xl font-bold">반 코드 넣기</h1>
        <p className="mt-3 text-xl text-slate-600">
          선생님이 이 태블릿에 처음 한 번만 넣습니다. 그다음부터는 묻지 않습니다.
        </p>
      </header>

      {!serverReady ? (
        <p role="alert" className="rounded-2xl bg-rose-100 p-4 text-xl text-rose-800">
          일기를 저장할 서버 설정이 없습니다. 내 컴퓨터의 .env.local 파일과 Cloudflare 빌드 변수에
          Supabase 주소와 열쇠를 넣어 주세요.
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          {notice && (
            <p className="rounded-2xl bg-amber-100 p-4 text-xl text-amber-900">{notice}</p>
          )}
          <label className="flex flex-col gap-2 text-xl font-semibold">
            반 코드
            <input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="off"
              autoFocus
              className="focus-visible:outline-brand rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-2xl font-normal focus-visible:outline-4"
            />
          </label>
          {error && (
            <p role="alert" className="rounded-2xl bg-rose-100 p-4 text-xl text-rose-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={checking}
            className="bg-brand rounded-xl px-8 py-3 text-xl font-bold text-white disabled:opacity-50"
          >
            {checking ? '확인하는 중' : '저장'}
          </button>
        </form>
      )}
    </main>
  )
}
