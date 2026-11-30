import { useRef, useState } from 'react'

type Props = {
  value: string
  onChange: (v: string) => void
  rows: number
  label: string
}

const COLS = 10

/**
 * 10칸 공책. 한 칸에 한 글자씩 보이고, 띄어쓰기도 한 칸을 차지한다.
 * 실제 입력은 보이지 않는 글상자가 받고, 글자는 칸에 그려 준다.
 * 글자는 언제나 끝에 붙는다(지울 때는 ← 지우기 키).
 */
export default function NotebookInput({ value, onChange, rows, label }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [focused, setFocused] = useState(false)
  const max = rows * COLS
  const chars = Array.from(value)

  function keepCaretAtEnd() {
    const t = ref.current
    if (!t) return
    const n = t.value.length
    t.setSelectionRange(n, n)
  }

  return (
    <div className="relative w-full">
      <div className="grid grid-cols-10 border-t-2 border-l-2 border-emerald-700/60 bg-white">
        {Array.from({ length: max }, (_, i) => (
          <div
            key={i}
            className="relative grid aspect-square place-items-center border-r-2 border-b-2 border-emerald-700/60 text-3xl sm:text-4xl"
          >
            {chars[i] ?? ''}
            {focused && i === chars.length && (
              <span className="bg-brand absolute top-1/2 left-2 h-3/5 w-1 -translate-y-1/2 animate-pulse rounded" />
            )}
          </div>
        ))}
      </div>
      <textarea
        ref={ref}
        aria-label={label}
        value={value}
        onChange={(e) =>
          onChange(Array.from(e.target.value.replace(/\n/g, '')).slice(0, max).join(''))
        }
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={keepCaretAtEnd}
        onKeyDown={(e) => {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
            e.preventDefault()
          }
          if (e.key === 'Enter') e.preventDefault()
        }}
        autoComplete="off"
        spellCheck={false}
        className="absolute inset-0 h-full w-full cursor-text resize-none opacity-0"
      />
      <p className="mt-2 text-right text-lg text-slate-500">
        {chars.length} / {max}칸
      </p>
    </div>
  )
}
