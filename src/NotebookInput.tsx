import { useLayoutEffect, useRef, useState } from 'react'
import HandNotebook from './HandNotebook.tsx'
import { COLS, type NotebookProps } from './notebookCells.ts'
import TypedNotebook from './TypedNotebook.tsx'

type Mode = 'hand' | 'keyboard'

/** 이 기기에서 마지막으로 고른 쓰기 방법을 기억한다. */
const KEY = 'writing.inputMode.v1'

/** 칸 한 변의 가장 작은·큰 길이(px, 1280×720 틀 기준) */
const MIN_CELL = 40
const MAX_CELL = 110
/** 공책 아래 줄(맞나요?·다른 글자·칸 수)과 「키보드로 쓰기」가 차지하는 높이 */
const BELOW_GRID = 96

function loadMode(): Mode {
  try {
    return localStorage.getItem(KEY) === 'keyboard' ? 'keyboard' : 'hand'
  } catch {
    return 'hand'
  }
}

/**
 * 10칸 공책. 손글씨(기본)와 키보드 가운데 골라 쓴다.
 * 놓인 자리에 남은 너비와 높이를 재어, 칸을 들어갈 수 있는 만큼 크게 만든다.
 */
export default function NotebookInput(props: Omit<NotebookProps, 'cellSize'>) {
  const [mode, setMode] = useState<Mode>(loadMode)
  const boxRef = useRef<HTMLDivElement>(null)
  const [cellSize, setCellSize] = useState(64)

  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const measure = () => {
      // 틀 전체가 줄어 있어도 1280×720 기준 크기로 잰다(offsetWidth/Height는 줄기 전 크기).
      const w = box.offsetWidth
      const h = box.offsetHeight
      const fit = Math.floor(Math.min(w / COLS, (h - BELOW_GRID) / props.rows))
      setCellSize(Math.max(MIN_CELL, Math.min(MAX_CELL, fit)))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [props.rows])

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
    <div
      ref={boxRef}
      className="flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center self-stretch"
    >
      <div className="flex w-fit flex-col gap-1">
        {mode === 'hand' ? (
          <HandNotebook {...props} cellSize={cellSize} />
        ) : (
          <TypedNotebook {...props} cellSize={cellSize} />
        )}
        <button
          type="button"
          onClick={switchMode}
          className="self-start text-base text-slate-500 underline underline-offset-4"
        >
          {mode === 'hand' ? '⌨️ 키보드로 쓰기' : '✏️ 손글씨로 쓰기'}
        </button>
      </div>
    </div>
  )
}
