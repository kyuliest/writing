/** 10칸 공책의 한 줄 칸 수 */
export const COLS = 10

/** 공책 칸에 들어갈 때 쓰는 공통 Props */
export type NotebookProps = {
  value: string
  onChange: (v: string) => void
  rows: number
  label: string
}

/** 글을 칸으로 나눈다. 띄어쓰기는 빈칸이 된다. */
export function toCells(value: string, max: number) {
  const cells = Array.from(value)
    .slice(0, max)
    .map((c) => (c === ' ' ? '' : c))
  while (cells.length < max) cells.push('')
  return cells
}

/** 칸을 글로 잇는다. 글자 사이의 빈칸은 띄어쓰기, 맨 뒤 빈칸은 버린다. */
export function toText(cells: string[]) {
  return cells
    .map((c) => c || ' ')
    .join('')
    .trimEnd()
}

/** 글자가 들어 있는 마지막 칸까지의 칸 수 */
export function usedCells(cells: string[]) {
  return cells.reduce((last, c, i) => (c ? i + 1 : last), 0)
}
