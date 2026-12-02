import { useEffect, useState } from 'react'
import { WrongClassCodeError, checkPin } from './server.ts'

type Props = {
  number: number
  classCode: string
  /** 다른 화면에서 돌아왔을 때 보여 줄 안내(예: 비밀번호가 바뀜) */
  notice?: string
  onOk: (pin: string) => void
  onBack: () => void
  onWrongClassCode: () => void
}

const PIN_LENGTH = 4
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'erase'] as const

const MESSAGES = {
  wrong: '비밀번호가 맞지 않습니다. 다시 눌러 주세요.',
  locked: '여러 번 틀려서 5분 동안 잠겼습니다. 선생님께 말씀해 주세요.',
  no_pin: '이 번호의 비밀번호가 아직 없습니다. 선생님께 말씀해 주세요.',
  offline: '비밀번호를 확인하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.',
} as const

/** 번호를 고른 뒤 숫자 4자리 비밀번호를 누르는 화면. 맞는지는 서버가 확인한다. */
export default function PinPad({
  number,
  classCode,
  notice,
  onOk,
  onBack,
  onWrongClassCode,
}: Props) {
  const [pin, setPin] = useState('')
  const [checking, setChecking] = useState(false)
  const [message, setMessage] = useState(notice ?? '')

  async function submit(full: string) {
    setChecking(true)
    try {
      const result = await checkPin(classCode, number, full)
      if (result === 'ok') {
        onOk(full)
        return
      }
      setMessage(MESSAGES[result] ?? MESSAGES.wrong)
    } catch (e) {
      if (e instanceof WrongClassCodeError) {
        onWrongClassCode()
        return
      }
      setMessage(MESSAGES.offline)
    } finally {
      setChecking(false)
    }
    setPin('')
  }

  function press(key: (typeof KEYS)[number]) {
    if (checking) return
    if (key === 'back') return onBack()
    if (key === 'erase') return setPin((p) => p.slice(0, -1))
    if (pin.length >= PIN_LENGTH) return
    const next = pin + key
    setPin(next)
    setMessage('')
    if (next.length === PIN_LENGTH) void submit(next)
  }

  // 컴퓨터 키보드로도 누를 수 있게 한다.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (/^[0-9]$/.test(e.key)) press(e.key as (typeof KEYS)[number])
      else if (e.key === 'Backspace') press('erase')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className="flex h-full flex-col items-center justify-center gap-5">
      <header className="text-center">
        <h1 className="text-4xl font-bold">{number}번</h1>
        <p className="mt-2 text-2xl text-slate-600">비밀번호 4자리를 눌러 주세요.</p>
      </header>

      <div className="flex gap-4" aria-label={`${pin.length}자리 눌렀습니다`}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span
            key={i}
            className={`h-6 w-6 rounded-full border-4 border-slate-400 ${i < pin.length ? 'border-brand bg-brand' : 'bg-white'}`}
          />
        ))}
      </div>

      <p role="alert" className="h-8 text-xl text-rose-700">
        {checking ? '확인하고 있습니다.' : message}
      </p>

      <div className="grid grid-cols-3 gap-3">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            disabled={checking}
            className={`h-20 w-32 rounded-2xl border-2 border-slate-200 bg-white font-bold shadow-sm active:scale-95 disabled:opacity-50 ${k === 'back' || k === 'erase' ? 'text-xl text-slate-600' : 'text-4xl'}`}
          >
            {k === 'back' ? '번호 바꾸기' : k === 'erase' ? '← 지우기' : k}
          </button>
        ))}
      </div>
    </main>
  )
}
