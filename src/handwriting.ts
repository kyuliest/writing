import { createWorker, PSM, type Worker } from 'tesseract.js'

/**
 * 칸 하나에 쓴 손글씨를 글자 하나로 읽는다. 기기 안에서만 읽는다(tesseract.js).
 * 인식 프로그램과 한국어 데이터는 우리 주소(public/tesseract/)에서 처음 한 번 받아 오고,
 * 아이 글씨는 기기 밖으로 나가지 않는다.
 */

/** 펜이 지나간 점들. 한 획 = 점 여러 개. */
export type Stroke = { x: number; y: number }[]

/** 완성형 한글 11,172자. 이 글자 가운데에서만 고르게 한다. */
const HANGUL = Array.from({ length: 11172 }, (_, i) => String.fromCharCode(0xac00 + i)).join('')

let workerPromise: Promise<Worker> | null = null

/** 인식 프로그램을 준비한다. 처음 한 번만 받아 오고, 그다음은 기기에 저장된 것을 쓴다. */
export function prepareRecognizer() {
  workerPromise ??= (async () => {
    const worker = await createWorker('kor', 1, {
      workerPath: '/tesseract/worker.min.js',
      corePath: '/tesseract',
      langPath: '/tesseract/lang',
      gzip: true,
    })
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.SINGLE_CHAR,
      tessedit_char_whitelist: HANGUL,
    })
    return worker
  })()
  workerPromise.catch(() => {
    // 실패하면 다음에 다시 받아 오도록 비운다.
    workerPromise = null
  })
  return workerPromise
}

const SIZE = 96
const MARGIN = 16

/**
 * 획을 흰 바탕 검은 글씨 그림으로 그린다. 글씨가 칸의 어디에 얼마나 크게 있든
 * 가운데에 같은 크기로 옮겨 그려서 인식이 잘 되게 한다.
 */
function strokesToImage(strokes: Stroke[], penWidth = 7) {
  const pts = strokes.flat()
  const minX = Math.min(...pts.map((p) => p.x))
  const maxX = Math.max(...pts.map((p) => p.x))
  const minY = Math.min(...pts.map((p) => p.y))
  const maxY = Math.max(...pts.map((p) => p.y))
  const box = Math.max(maxX - minX, maxY - minY, 1)
  const scale = (SIZE - MARGIN * 2) / box
  const offX = (SIZE - (maxX - minX) * scale) / 2
  const offY = (SIZE - (maxY - minY) * scale) / 2

  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.strokeStyle = '#000'
  ctx.lineWidth = penWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const s of strokes) {
    if (s.length === 0) continue
    ctx.beginPath()
    ctx.moveTo((s[0].x - minX) * scale + offX, (s[0].y - minY) * scale + offY)
    for (const p of s.slice(1)) ctx.lineTo((p.x - minX) * scale + offX, (p.y - minY) * scale + offY)
    if (s.length === 1)
      ctx.lineTo((s[0].x - minX) * scale + offX + 0.1, (s[0].y - minY) * scale + offY)
    ctx.stroke()
  }
  return canvas
}

export type Recognized = { char: string; confidence: number }

/** 그림 한 장을 글자 하나로 읽는다. 읽지 못하면 char가 빈칸이다. */
export async function recognizeImage(image: HTMLCanvasElement): Promise<Recognized> {
  const worker = await prepareRecognizer()
  const { data } = await worker.recognize(image)
  const char = Array.from(data.text).find((c) => HANGUL.includes(c)) ?? ''
  return { char, confidence: data.confidence }
}

/** 가장 그럴듯한 글자와, 틀렸을 때 골라 쓸 다른 후보들 */
export type Reading = { char: string; candidates: string[] }

/**
 * 칸에 쓴 획을 읽는다. 인식 프로그램이 후보 목록을 주지 않아서,
 * 펜 굵기를 바꿔 세 번 읽고 나온 글자들을 후보로 쓴다.
 */
export async function recognizeStrokes(strokes: Stroke[]): Promise<Reading> {
  if (strokes.flat().length === 0) return { char: '', candidates: [] }
  const reads: Recognized[] = []
  for (const pen of [7, 4, 11]) reads.push(await recognizeImage(strokesToImage(strokes, pen)))
  const score = new Map<string, number>()
  for (const r of reads)
    if (r.char) score.set(r.char, (score.get(r.char) ?? 0) + 100 + r.confidence)
  const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c)
  return { char: ranked[0] ?? '', candidates: ranked.slice(1) }
}

if (import.meta.env.DEV) {
  Object.assign(window, { __hw: { prepareRecognizer, recognizeStrokes, recognizeImage } })
}
