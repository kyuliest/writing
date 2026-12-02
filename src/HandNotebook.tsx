import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { prepareRecognizer, recognizeStrokes, type Stroke } from './handwriting.ts'
import {
  COLS,
  cellStyle,
  gridStyle,
  toCells,
  toText,
  usedCells,
  type NotebookProps,
} from './notebookCells.ts'

/** 펜을 떼고 이만큼 기다렸다가 그 칸을 읽는다(받침까지 쓸 시간). */
const WAIT_MS = 900

type Ready = 'loading' | 'ready' | 'error'

/**
 * 손글씨로 쓰는 10칸 공책. 칸마다 손가락·펜·마우스로 한 글자씩 쓰면
 * 잠시 뒤 그 칸이 글자로 바뀐다. 글씨는 기기 안에서 읽는다(handwriting.ts).
 * - 비워 둔 칸은 띄어쓰기.
 * - 잘못 읽었으면 그 칸에 다시 쓰거나, 아래의 다른 글자를 누른다.
 */
export default function HandNotebook({ value, onChange, rows, label, cellSize }: NotebookProps) {
  const max = rows * COLS
  const [cells, setCells] = useState(() => toCells(value, max))
  const cellsRef = useRef(cells)
  const [reading, setReading] = useState<number[]>([])
  const [cleared, setCleared] = useState<number[]>(() => Array(max).fill(0))
  const [selected, setSelected] = useState<number | null>(null)
  const [candidates, setCandidates] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [ready, setReady] = useState<Ready>('loading')

  useEffect(() => {
    prepareRecognizer()
      .then(() => setReady('ready'))
      .catch(() => setReady('error'))
  }, [])

  function update(next: string[]) {
    cellsRef.current = next
    setCells(next)
    onChange(toText(next))
  }

  /** 그 칸의 손글씨를 지운다(글자는 그대로). */
  function clearInk(i: number) {
    setCleared((v) => v.map((n, j) => (j === i ? n + 1 : n)))
  }

  async function handleInk(i: number, strokes: Stroke[]) {
    setSelected(i)
    setCandidates([])
    setNotice('')
    setReading((r) => [...r, i])
    try {
      const { char, candidates: others } = await recognizeStrokes(strokes)
      const next = [...cellsRef.current]
      next[i] = char
      update(next)
      setCandidates(others)
      if (!char) setNotice('글씨를 읽지 못했습니다. 그 칸에 다시 써 주세요.')
    } catch {
      setReady('error')
      setNotice(
        '글씨를 읽는 프로그램을 준비하지 못했습니다. 인터넷 연결을 확인하고 다시 써 주세요.',
      )
    } finally {
      setReading((r) => r.filter((j) => j !== i))
      clearInk(i)
    }
  }

  function choose(c: string) {
    if (selected === null) return
    const before = cellsRef.current[selected]
    const next = [...cellsRef.current]
    next[selected] = c
    update(next)
    // 방금 고른 글자 대신, 원래 읽은 글자를 후보로 남긴다.
    setCandidates((list) => [before, ...list.filter((x) => x !== c)].filter(Boolean))
  }

  function empty() {
    if (selected === null) return
    const next = [...cellsRef.current]
    next[selected] = ''
    update(next)
    setCandidates([])
    clearInk(selected)
  }

  const selectedChar = selected === null ? '' : cells[selected]

  return (
    <div className="w-fit max-w-full">
      <div
        role="group"
        aria-label={label}
        style={gridStyle(cellSize)}
        className="grid w-fit touch-none border-t-2 border-l-2 border-emerald-700/60 bg-white select-none"
      >
        {cells.map((c, i) => (
          <HandCell
            key={i}
            char={c}
            size={cellSize}
            label={`${label} ${i + 1}번째 칸`}
            reading={reading.includes(i)}
            selected={selected === i}
            clearSignal={cleared[i]}
            onStart={() => {
              setSelected(i)
              setCandidates([])
              setNotice('')
            }}
            onInk={(strokes) => handleInk(i, strokes)}
          />
        ))}
      </div>

      <div className="mt-2 flex min-h-12 flex-wrap items-center gap-2 text-lg">
        {ready === 'loading' && <p className="text-slate-500">글씨 읽기를 준비하고 있습니다.</p>}
        {notice && (
          <p role="alert" className="text-rose-700">
            {notice}
          </p>
        )}
        {!notice && selected !== null && selectedChar && (
          <>
            <span className="text-slate-600">
              「<b className="text-slate-900">{selectedChar}</b>」 맞나요?
            </span>
            {candidates.length > 0 && <span className="text-slate-500">다른 글자:</span>}
            {candidates.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => choose(c)}
                className="rounded-lg border-2 border-slate-300 bg-white px-3 py-1 text-2xl font-semibold"
              >
                {c}
              </button>
            ))}
            <button
              type="button"
              onClick={empty}
              className="rounded-lg border-2 border-slate-300 bg-white px-3 py-1 text-base text-slate-600"
            >
              칸 비우기
            </button>
          </>
        )}
        <span className="ml-auto text-slate-500">
          {usedCells(cells)} / {max}칸
        </span>
      </div>
    </div>
  )
}

type CellProps = {
  char: string
  /** 칸 한 변의 길이(px) */
  size: number
  label: string
  reading: boolean
  selected: boolean
  /** 이 값이 바뀌면 칸의 손글씨를 지운다. */
  clearSignal: number
  onStart: () => void
  onInk: (strokes: Stroke[]) => void
}

/** 손글씨 칸 하나. 획을 모았다가 펜을 뗀 뒤 잠시 쉬면 onInk로 넘긴다. */
function HandCell({
  char,
  size,
  label,
  reading,
  selected,
  clearSignal,
  onStart,
  onInk,
}: CellProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Stroke[]>([])
  const drawing = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const [hasInk, setHasInk] = useState(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // 읽기가 끝나면 손글씨를 지우고 글자를 보여 준다.
  useEffect(() => {
    if (clearSignal === 0) return
    strokes.current = []
    setHasInk(false)
    const cv = canvasRef.current
    cv?.getContext('2d')?.clearRect(0, 0, cv.width, cv.height)
  }, [clearSignal])

  function point(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  function prepareCanvas() {
    const cv = canvasRef.current
    if (!cv) return null
    const rect = cv.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    if (cv.width !== Math.round(rect.width * dpr)) {
      cv.width = Math.round(rect.width * dpr)
      cv.height = Math.round(rect.height * dpr)
    }
    const ctx = cv.getContext('2d')
    if (!ctx) return null
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.lineWidth = Math.max(2, rect.width / 22)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#1e293b'
    return ctx
  }

  function down(e: PointerEvent<HTMLCanvasElement>) {
    e.preventDefault()
    window.clearTimeout(timer.current)
    if (strokes.current.length === 0) onStart()
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true
    const p = point(e)
    strokes.current.push([p])
    setHasInk(true)
    const ctx = prepareCanvas()
    ctx?.beginPath()
    ctx?.moveTo(p.x, p.y)
    ctx?.lineTo(p.x + 0.1, p.y)
    ctx?.stroke()
  }

  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return
    const stroke = strokes.current[strokes.current.length - 1]
    const ctx = canvasRef.current?.getContext('2d')
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]
    const rect = e.currentTarget.getBoundingClientRect()
    for (const ev of events) {
      const p = { x: ev.clientX - rect.left, y: ev.clientY - rect.top }
      const last = stroke[stroke.length - 1]
      stroke.push(p)
      ctx?.beginPath()
      ctx?.moveTo(last.x, last.y)
      ctx?.lineTo(p.x, p.y)
      ctx?.stroke()
    }
  }

  function up() {
    if (!drawing.current) return
    drawing.current = false
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const done = strokes.current
      if (done.length > 0) onInk(done)
    }, WAIT_MS)
  }

  return (
    <div
      style={cellStyle(size)}
      className={`relative border-r-2 border-b-2 border-emerald-700/60 ${selected ? 'bg-brand/10' : ''}`}
    >
      {!hasInk && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center"
        >
          {char}
        </span>
      )}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={char ? `${label}: ${char}` : `${label}: 비어 있음`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={`absolute inset-0 h-full w-full cursor-crosshair ${reading ? 'animate-pulse' : ''}`}
      />
    </div>
  )
}
