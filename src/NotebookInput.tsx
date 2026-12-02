import { useRef, useState, type KeyboardEvent } from 'react'

type Props = {
  value: string
  onChange: (v: string) => void
  rows: number
  label: string
}

const COLS = 10

/** 글을 칸으로 나눈다. 띄어쓰기는 빈칸이 된다. */
function toCells(value: string, max: number) {
  const cells = Array.from(value)
    .slice(0, max)
    .map((c) => (c === ' ' ? '' : c))
  while (cells.length < max) cells.push('')
  return cells
}

/** 칸을 글로 잇는다. 글자 사이의 빈칸은 띄어쓰기, 맨 뒤 빈칸은 버린다. */
function toText(cells: string[]) {
  return cells
    .map((c) => c || ' ')
    .join('')
    .trimEnd()
}

/**
 * 국어 공책처럼 칸마다 한 글자씩 쓰는 10칸 공책.
 * 칸 하나하나가 따로 된 입력칸이라, 갤럭시탭에서 S펜으로 한 칸에 한 글자를 쓰면
 * 태블릿의 「S펜으로 텍스트 입력」이 그 칸의 글자로 바꿔 넣는다.
 * - 빈칸으로 남긴 칸은 띄어쓰기가 된다.
 * - 한 칸에 두 글자 이상 들어오면 나머지는 다음 칸으로 넘어간다(키보드로 이어 쓸 때).
 * - 빈칸에서 ← 지우기를 누르면 앞 칸으로 가서 지운다.
 */
export default function NotebookInput({ value, onChange, rows, label }: Props) {
  const max = rows * COLS
  const [cells, setCells] = useState(() => toCells(value, max))
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const composing = useRef(false)

  const used = cells.reduce((last, c, i) => (c ? i + 1 : last), 0)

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
    <div className="w-full">
      <div
        role="group"
        aria-label={label}
        className="grid grid-cols-10 border-t-2 border-l-2 border-emerald-700/60 bg-white"
      >
        {cells.map((c, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            aria-label={`${label} ${i + 1}번째 칸`}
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
            className="focus:bg-brand/10 aspect-square w-full min-w-0 rounded-none border-r-2 border-b-2 border-emerald-700/60 bg-transparent p-0 text-center text-3xl caret-transparent outline-none sm:text-4xl"
          />
        ))}
      </div>
      <p className="mt-2 text-right text-lg text-slate-500">
        {used} / {max}칸
      </p>
    </div>
  )
}
