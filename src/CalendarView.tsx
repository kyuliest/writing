import { useState } from 'react'
import { MOODS, type Entry } from './diary.ts'
import { WEEKDAYS, koreanDate, toISO, todayISO } from './dates.ts'
import Face from './Face.tsx'
import type { Entries, LoadState } from './App.tsx'

type Props = {
  number: number
  entries: Entries
  loadState: LoadState
  onReload: () => void
  onWrite: (date: string) => void
  onChangeNumber: () => void
}

/** 내 마음 달력. 일기를 쓴 날에는 그날 고른 색의 표정이 나온다. */
export default function CalendarView({
  number,
  entries,
  loadState,
  onReload,
  onWrite,
  onChangeNumber,
}: Props) {
  const now = new Date()
  const today = todayISO()
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [opened, setOpened] = useState<Entry | null>(null)

  const startDay = new Date(month.y, month.m, 1).getDay()
  const dayCount = new Date(month.y, month.m + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array.from({ length: startDay }, () => null),
    ...Array.from({ length: dayCount }, (_, i) => i + 1),
  ]
  const isThisMonth = month.y === now.getFullYear() && month.m === now.getMonth()

  function moveMonth(diff: number) {
    const d = new Date(month.y, month.m + diff, 1)
    setMonth({ y: d.getFullYear(), m: d.getMonth() })
  }

  function openDay(date: string) {
    const entry = entries[date]
    if (entry) setOpened(entry)
    else onWrite(date)
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-6 landscape:max-w-5xl landscape:gap-3 landscape:p-4">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{number}번 마음 달력</h1>
        <button
          type="button"
          onClick={onChangeNumber}
          className="rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-lg font-semibold"
        >
          번호 바꾸기
        </button>
      </header>

      <section className="rounded-3xl bg-white p-5 shadow-sm landscape:px-5 landscape:py-3">
        <div className="mb-4 flex items-center justify-center gap-6 landscape:mb-1">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            aria-label="지난달"
            className="h-12 w-12 rounded-full text-3xl hover:bg-slate-100"
          >
            ‹
          </button>
          <h2 className="text-2xl font-bold">
            {month.y}년 {month.m + 1}월
          </h2>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            disabled={isThisMonth}
            aria-label="다음 달"
            className="h-12 w-12 rounded-full text-3xl hover:bg-slate-100 disabled:opacity-20"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-y-3 text-center landscape:gap-y-1">
          {WEEKDAYS.map((w, i) => (
            <div
              key={w}
              className={`text-lg font-semibold ${i === 0 ? 'text-rose-500' : i === 6 ? 'text-sky-600' : 'text-slate-500'}`}
            >
              {w}
            </div>
          ))}
          {cells.map((day, i) => {
            if (day === null) return <div key={`blank-${i}`} />
            const date = toISO(new Date(month.y, month.m, day))
            const entry = entries[date]
            const isFuture = date > today
            const isToday = date === today
            return (
              <button
                key={date}
                type="button"
                disabled={isFuture || loadState !== 'ready'}
                onClick={() => openDay(date)}
                aria-label={`${koreanDate(date)}${entry ? `, ${entry.word}` : ', 아직 안 씀'}`}
                className="flex flex-col items-center gap-1 rounded-2xl py-1 hover:bg-slate-50 disabled:opacity-30 landscape:flex-row landscape:justify-center landscape:gap-2"
              >
                {entry ? (
                  <Face color={entry.color} size={52} />
                ) : (
                  <span className="block h-[52px] w-[52px] rounded-full border-2 border-dashed border-slate-300 bg-slate-50" />
                )}
                <span
                  className={`rounded-full px-2 text-base ${isToday ? 'bg-brand font-bold text-white' : 'text-slate-500'}`}
                >
                  {day}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {loadState === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl bg-rose-100 p-4 text-center"
        >
          <p className="text-xl text-rose-800">
            일기를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.
          </p>
          <button
            type="button"
            onClick={onReload}
            className="bg-brand rounded-xl px-6 py-3 text-xl font-semibold text-white"
          >
            다시 불러오기
          </button>
        </div>
      ) : (
        <p className="text-center text-xl text-slate-600">
          {loadState === 'loading' ? '불러오는 중입니다.' : '쓰고 싶은 날을 눌러 주세요.'}
        </p>
      )}

      {opened && (
        <div
          className="fixed inset-0 z-10 grid place-items-center bg-black/40 p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${koreanDate(opened.date)} 일기`}
        >
          <div className={`w-full max-w-xl rounded-3xl p-6 shadow-xl ${MOODS[opened.color].soft}`}>
            <div className="flex items-center gap-4">
              <Face color={opened.color} size={72} />
              <div>
                <p className="text-xl text-slate-600">{koreanDate(opened.date)}</p>
                <p className="text-2xl font-bold">{opened.word}</p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-white p-5 text-2xl leading-relaxed break-keep">
              {opened.sentence}
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setOpened(null)
                  onWrite(opened.date)
                }}
                className="rounded-xl border-2 border-slate-300 bg-white px-5 py-3 text-xl font-semibold"
              >
                다시 쓰기
              </button>
              <button
                type="button"
                onClick={() => setOpened(null)}
                className="bg-brand rounded-xl px-6 py-3 text-xl font-semibold text-white"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
