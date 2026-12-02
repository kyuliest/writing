import { useState } from 'react'
import HandNotebook from './HandNotebook.tsx'
import type { NotebookProps } from './notebookCells.ts'
import TypedNotebook from './TypedNotebook.tsx'

type Mode = 'hand' | 'keyboard'

/** 이 기기에서 마지막으로 고른 쓰기 방법을 기억한다. */
const KEY = 'writing.inputMode.v1'

function loadMode(): Mode {
  try {
    return localStorage.getItem(KEY) === 'keyboard' ? 'keyboard' : 'hand'
  } catch {
    return 'hand'
  }
}

/** 10칸 공책. 손글씨(기본)와 키보드 가운데 골라 쓴다. */
export default function NotebookInput(props: NotebookProps) {
  const [mode, setMode] = useState<Mode>(loadMode)

  function switchMode() {
    const next: Mode = mode === 'hand' ? 'keyboard' : 'hand'
    setMode(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // 기억하지 못해도 지금은 바뀐다.
    }
  }

  return (
    <div className="mx-auto flex w-fit max-w-full flex-col gap-1">
      {mode === 'hand' ? <HandNotebook {...props} /> : <TypedNotebook {...props} />}
      <button
        type="button"
        onClick={switchMode}
        className="self-start text-base text-slate-500 underline underline-offset-4"
      >
        {mode === 'hand' ? '⌨️ 키보드로 쓰기' : '✏️ 손글씨로 쓰기'}
      </button>
    </div>
  )
}
