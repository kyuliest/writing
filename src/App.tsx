import { useEffect, useState } from 'react'
import CalendarView from './CalendarView.tsx'
import ClassCodeGate from './ClassCodeGate.tsx'
import DiaryWriter from './DiaryWriter.tsx'
import NumberPicker from './NumberPicker.tsx'
import type { Entry } from './diary.ts'
import { WrongClassCodeError, listEntries, saveEntry } from './server.ts'
import { loadClassCode, saveClassCode } from './storage.ts'

/** 날짜별 일기(한 번호 것만) */
export type Entries = Record<string, Entry>

export type LoadState = 'loading' | 'error' | 'ready'

const CODE_CHANGED = '반 코드가 바뀌었습니다. 새 반 코드를 넣어 주세요.'

/** (반 코드 넣기) → 번호 고르기 → 내 마음 달력 → 겪은 일 쓰기 */
export default function App() {
  const [classCode, setClassCode] = useState(loadClassCode)
  const [codeNotice, setCodeNotice] = useState('')
  const [number, setNumber] = useState<number | null>(null)
  const [entries, setEntries] = useState<Entries>({})
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [reloadCount, setReloadCount] = useState(0)
  const [writingDate, setWritingDate] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function forgetCode() {
    saveClassCode('')
    setClassCode('')
    setCodeNotice(CODE_CHANGED)
    setNumber(null)
    setWritingDate(null)
  }

  useEffect(() => {
    if (number === null || !classCode) return
    let stale = false
    setLoadState('loading')
    listEntries(classCode, number)
      .then((found) => {
        if (stale) return
        setEntries(found)
        setLoadState('ready')
      })
      .catch((e: unknown) => {
        if (stale) return
        if (e instanceof WrongClassCodeError) forgetCode()
        else setLoadState('error')
      })
    return () => {
      stale = true
    }
  }, [classCode, number, reloadCount])

  async function handleDone(entry: Entry) {
    setSaving(true)
    setError('')
    try {
      await saveEntry(classCode, entry)
      setEntries((prev) => ({ ...prev, [entry.date]: entry }))
      setWritingDate(null)
    } catch (e) {
      if (e instanceof WrongClassCodeError) forgetCode()
      else setError('저장하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.')
    } finally {
      setSaving(false)
    }
  }

  if (!classCode) {
    return (
      <ClassCodeGate
        notice={codeNotice}
        onSaved={(code) => {
          saveClassCode(code)
          setClassCode(code)
          setCodeNotice('')
        }}
      />
    )
  }

  if (number === null) return <NumberPicker onPick={setNumber} />

  if (writingDate) {
    return (
      <DiaryWriter
        key={writingDate}
        number={number}
        date={writingDate}
        existing={entries[writingDate]}
        onDone={handleDone}
        onCancel={() => {
          setWritingDate(null)
          setError('')
        }}
        saving={saving}
        error={error}
      />
    )
  }

  return (
    <CalendarView
      number={number}
      entries={entries}
      loadState={loadState}
      onReload={() => setReloadCount((n) => n + 1)}
      onWrite={setWritingDate}
      onChangeNumber={() => {
        setNumber(null)
        setEntries({})
        setLoadState('loading')
      }}
    />
  )
}
