import { useRef, useState, type KeyboardEvent } from 'react'
import {
  COLS,
  cellStyle,
  gridStyle,
  toCells,
  toText,
  usedCells,
  type NotebookProps,
} from './notebookCells.ts'

/**
 * 키보드로 쓰는 10칸 공책. 칸마다 한 글자씩 들어간다.
 * 칸 하나하나가 따로 된 입력칸이라, 갤럭시탭에서 S펜으로 한 칸에 한 글자를 쓰면
 * 태블릿의 「S펜으로 텍스트 입력」이 그 칸의 글자로 바꿔 넣는다.
 * - 빈칸으로 남긴 칸은 띄어쓰기가 된다.
 * - 한 칸에 두 글자 이상 들어오면 나머지는 다음 칸으로 넘어간다(키보드로 이어 쓸 때).
 * - 빈칸에서 ← 지우기를 누르면 앞 칸으로 가서 지운다.
 */
export default function TypedNotebook({ value, onChange, rows, label, cellSize }: NotebookProps) {
  const max = rows * COLS
  const [cells, setCells] = useState(() => toCells(value, max))
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const composing = useRef(false)

  const used = usedCells(cells)

  function update(next: string[]) {
    setCells(next)
    onChange(toText(next))
  }

  function focusCell(i: number) {
    const el = refs.current[Math.max(0, Math.min(i, max - 1))]
    if (!el) return
    el.focus()
    const n = el.value.length
    el.setSelectionRange(n, n)
  }

  /** i번 칸에 들어온 글을 한 칸에 한 글자씩 나눠 넣는다. */
  function place(i: number, text: string) {
    const next = [...cells]
    const chars = Array.from(text)
    if (chars.length === 0) {
      next[i] = ''
      update(next)
      return
    }
    let j = i
    for (const c of chars) {
      if (j >= max) break
      next[j] = c === ' ' ? '' : c
      j++
    }
    update(next)
    // 다 채운 다음 칸으로 간다. 키보드로 이어 쓸 때 편하다.
    if (j < max) focusCell(j)
  }

  function handleChange(i: number, text: string) {
    if (composing.current) {
      // 한글을 조합하는 동안(ㅎ → 하 → 한)은 그 칸에 그대로 둔다.
      const next = [...cells]
      next[i] = text
      update(next)
      return
    }
    place(i, text)
  }

  function handleKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (composing.current) return
    if (e.key === 'Backspace' && !cells[i] && i > 0) {
      e.preventDefault()
      const next = [...cells]
      next[i - 1] = ''
      update(next)
      focusCell(i - 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      focusCell(i - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      focusCell(i + 1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
    }
  }

  return (
    <div className="w-fit max-w-full">
      <div
        role="group"
        aria-label={label}
        style={gridStyle(cellSize)}
        className="grid w-fit border-t-2 border-l-2 border-emerald-700/60 bg-white"
      >
        {cells.map((c, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            aria-label={`${label} ${i + 1}번째 칸`}
            style={cellStyle(cellSize)}
            value={c}
            onChange={(e) => handleChange(i, e.target.value)}
            onCompositionStart={() => {
              composing.current = true
            }}
            onCompositionEnd={(e) => {
              composing.current = false
              place(i, e.currentTarget.value)
            }}
            onKeyDown={(e) => handleKeyDown(i, e)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="focus:bg-brand/10 min-w-0 rounded-none border-r-2 border-b-2 border-emerald-700/60 bg-transparent p-0 text-center caret-transparent outline-none"
          />
        ))}
      </div>
      <p className="mt-2 text-right text-lg text-slate-500">
        {used} / {max}칸
      </p>
    </div>
  )
}
