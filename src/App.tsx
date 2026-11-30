import { useState } from 'react'
import CalendarView from './CalendarView.tsx'
import DiaryWriter from './DiaryWriter.tsx'
import NumberPicker from './NumberPicker.tsx'
import type { Entry } from './diary.ts'
import { entryKey, loadEntries, saveEntries } from './storage.ts'

/** 번호 고르기 → 내 마음 달력 → 겪은 일 쓰기 */
export default function App() {
  const [number, setNumber] = useState<number | null>(null)
  const [entries, setEntries] = useState(loadEntries)
  const [writingDate, setWritingDate] = useState<string | null>(null)
  const [error, setError] = useState('')

  function handleDone(entry: Entry) {
    const next = { ...entries, [entryKey(entry.number, entry.date)]: entry }
    if (!saveEntries(next)) {
      setError('일기를 저장하지 못했습니다. 선생님께 알려 주세요.')
      return
    }
    setEntries(next)
    setWritingDate(null)
    setError('')
  }

  if (number === null) return <NumberPicker onPick={setNumber} />

  if (writingDate) {
    return (
      <DiaryWriter
        key={writingDate}
        number={number}
        date={writingDate}
        existing={entries[entryKey(number, writingDate)]}
        onDone={handleDone}
        onCancel={() => {
          setWritingDate(null)
          setError('')
        }}
        error={error}
      />
    )
  }

  return (
    <CalendarView
      number={number}
      entries={entries}
      onWrite={setWritingDate}
      onChangeNumber={() => setNumber(null)}
    />
  )
}
