import { useEffect, useState } from 'react'
import CalendarView from './CalendarView.tsx'
import ClassCodeGate from './ClassCodeGate.tsx'
import DiaryWriter from './DiaryWriter.tsx'
import NumberPicker from './NumberPicker.tsx'
import PinPad from './PinPad.tsx'
import type { Entry } from './diary.ts'
import { WrongClassCodeError, WrongPinError, listEntries, saveEntry } from './server.ts'
import { loadClassCode, saveClassCode } from './storage.ts'

/** 날짜별 일기(한 번호 것만) */
export type Entries = Record<string, Entry>

export type LoadState = 'loading' | 'error' | 'ready'

const CODE_CHANGED = '반 코드가 바뀌었습니다. 새 반 코드를 넣어 주세요.'
const PIN_CHANGED = '비밀번호가 바뀌었거나 잠겼습니다. 다시 눌러 주세요.'

/** (반 코드 넣기) → 번호 고르기 → 비밀번호 → 내 마음 달력 → 겪은 일 쓰기 */
export default function App() {
  const [classCode, setClassCode] = useState(loadClassCode)
  const [codeNotice, setCodeNotice] = useState('')
  const [number, setNumber] = useState<number | null>(null)
  // 비밀번호는 기기에 저장하지 않는다. 번호를 바꾸거나 앱을 다시 열면 다시 누른다.
  const [pin, setPin] = useState<string | null>(null)
  const [pinNotice, setPinNotice] = useState('')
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
    setPin(null)
    setWritingDate(null)
  }

  function forgetPin() {
    setPin(null)
    setPinNotice(PIN_CHANGED)
    setWritingDate(null)
    setEntries({})
    setLoadState('loading')
  }

  function changeNumber() {
    setNumber(null)
    setPin(null)
    setPinNotice('')
    setEntries({})
    setLoadState('loading')
  }

  useEffect(() => {
    if (number === null || pin === null || !classCode) return
    let stale = false
    setLoadState('loading')
    listEntries(classCode, number, pin)
      .then((found) => {
        if (stale) return
        setEntries(found)
        setLoadState('ready')
      })
      .catch((e: unknown) => {
        if (stale) return
        if (e instanceof WrongClassCodeError) forgetCode()
        else if (e instanceof WrongPinError) forgetPin()
        else setLoadState('error')
      })
    return () => {
      stale = true
    }
  }, [classCode, number, pin, reloadCount])

  async function handleDone(entry: Entry) {
    if (pin === null) return
    setSaving(true)
    setError('')
    try {
      await saveEntry(classCode, pin, entry)
      setEntries((prev) => ({ ...prev, [entry.date]: entry }))
      setWritingDate(null)
    } catch (e) {
      if (e instanceof WrongClassCodeError) forgetCode()
      else if (e instanceof WrongPinError) forgetPin()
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

  if (pin === null) {
    return (
      <PinPad
        key={number}
        number={number}
        classCode={classCode}
        notice={pinNotice}
        onOk={(p) => {
          setPin(p)
          setPinNotice('')
        }}
        onBack={changeNumber}
        onWrongClassCode={forgetCode}
      />
    )
  }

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
      onChangeNumber={changeNumber}
    />
  )
}
