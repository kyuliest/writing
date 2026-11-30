import { useState } from 'react'
import {
  MOOD_ORDER,
  MOODS,
  OTHER_PLACE,
  WHEN,
  WHERE,
  WHO,
  buildSentence,
  type Choice,
  type Draft,
  type Entry,
} from './diary.ts'
import { koreanDate } from './dates.ts'
import Face from './Face.tsx'
import NotebookInput from './NotebookInput.tsx'

type Props = {
  number: number
  date: string
  existing?: Entry
  onDone: (entry: Entry) => void
  onCancel: () => void
  /** 서버에 저장하는 동안 true. 「완성」을 두 번 누르지 않게 막는다. */
  saving: boolean
  error: string
}

const STEPS = ['when', 'where', 'who', 'what', 'color', 'word', 'why', 'check'] as const
type Step = (typeof STEPS)[number]

const QUESTIONS: Record<Step, string> = {
  when: '언제 있었던 일인가요?',
  where: '어디에서 있었던 일인가요?',
  who: '누구와 함께였나요?',
  what: '무슨 일이 있었나요?',
  color: '그때 마음은 무슨 색이었나요?',
  word: '어떤 마음이었나요?',
  why: '왜 그런 마음이 들었나요?',
  check: '내 일기를 읽어 보세요.',
}

function draftFrom(entry?: Entry): Draft {
  if (!entry) return { what: '', why: '', whereText: '' }
  const { when, where, whereText, who, what, color, word, why } = entry
  return { when, where, whereText: whereText ?? '', who, what, color, word, why }
}

/** 겪은 일 쓰기. 한 화면에 질문 하나씩 묻고, 마지막에 이어 붙인 문장을 보여 준다. */
export default function DiaryWriter({
  number,
  date,
  existing,
  onDone,
  onCancel,
  saving,
  error,
}: Props) {
  const [stepIndex, setStepIndex] = useState(0)
  const [draft, setDraft] = useState<Draft>(() => draftFrom(existing))
  const step = STEPS[stepIndex]
  const sentence = buildSentence(draft)

  const next = () => setStepIndex((i) => Math.min(i + 1, STEPS.length - 1))
  const prev = () => setStepIndex((i) => Math.max(i - 1, 0))

  function pick(key: 'when' | 'where' | 'who', id: string) {
    setDraft((d) => ({ ...d, [key]: id }))
    next()
  }

  /** 「기타」는 장소를 직접 써야 하니 바로 넘어가지 않는다. */
  function pickPlace(id: string) {
    if (id === OTHER_PLACE) setDraft((d) => ({ ...d, where: id }))
    else {
      setDraft((d) => ({ ...d, where: id, whereText: '' }))
      next()
    }
  }

  const placeDone =
    !!draft.where && (draft.where !== OTHER_PLACE || draft.whereText.trim().length > 0)

  const canGoNext =
    (step === 'when' && !!draft.when) ||
    (step === 'where' && placeDone) ||
    (step === 'who' && !!draft.who) ||
    (step === 'what' && draft.what.trim().length > 0) ||
    (step === 'color' && !!draft.color) ||
    (step === 'word' && !!draft.word) ||
    step === 'why'

  function finish() {
    if (!draft.when || !draft.where || !placeDone || !draft.who || !draft.color || !draft.word)
      return
    onDone({
      date,
      number,
      when: draft.when,
      where: draft.where,
      whereText: draft.where === OTHER_PLACE ? draft.whereText.trim() : '',
      who: draft.who,
      what: draft.what.trim(),
      color: draft.color,
      word: draft.word,
      why: draft.why.trim(),
      sentence,
      savedAt: new Date().toISOString(),
    })
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-lg text-slate-500">{number}번</p>
          <h1 className="text-2xl font-bold">{koreanDate(date)}</h1>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-lg font-semibold"
        >
          달력으로
        </button>
      </header>

      <ol className="flex gap-2" aria-label={`${STEPS.length}단계 중 ${stepIndex + 1}단계`}>
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={`h-3 flex-1 rounded-full ${i <= stepIndex ? 'bg-brand' : 'bg-slate-200'}`}
          />
        ))}
      </ol>

      <h2 className="text-3xl font-bold">{QUESTIONS[step]}</h2>

      <section className="flex-1">
        {step === 'when' && (
          <ChoiceGrid list={WHEN} selected={draft.when} onPick={(id) => pick('when', id)} />
        )}
        {step === 'where' && (
          <div className="flex flex-col gap-4">
            <ChoiceGrid list={WHERE} selected={draft.where} onPick={pickPlace} />
            {draft.where === OTHER_PLACE && (
              <div className="flex flex-col gap-3">
                <p className="text-2xl font-semibold">어디였는지 써 주세요.</p>
                <NotebookInput
                  label="어디였는지 쓰는 칸"
                  rows={1}
                  value={draft.whereText}
                  onChange={(whereText) => setDraft((d) => ({ ...d, whereText }))}
                />
              </div>
            )}
          </div>
        )}
        {step === 'who' && (
          <ChoiceGrid list={WHO} selected={draft.who} onPick={(id) => pick('who', id)} />
        )}

        {step === 'what' && (
          <NotebookInput
            label="무슨 일이 있었는지 쓰는 칸"
            rows={3}
            value={draft.what}
            onChange={(what) => setDraft((d) => ({ ...d, what }))}
          />
        )}

        {step === 'color' && (
          <div className="grid grid-cols-2 gap-4">
            {MOOD_ORDER.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setDraft((d) => ({ ...d, color: c, word: d.color === c ? d.word : undefined }))
                  next()
                }}
                aria-pressed={draft.color === c}
                className={`flex min-h-40 flex-col items-center justify-center gap-3 rounded-3xl p-4 text-center ${MOODS[c].bg} ${draft.color === c ? 'ring-8 ring-slate-800/70' : ''}`}
              >
                <span className="rounded-full bg-white/50 p-1.5">
                  <Face color={c} size={64} />
                </span>
                <span className="text-lg font-semibold text-slate-900">{MOODS[c].hint}</span>
              </button>
            ))}
          </div>
        )}

        {step === 'word' && draft.color && (
          <div className={`rounded-3xl p-5 ${MOODS[draft.color].soft}`}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {MOODS[draft.color].words.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => {
                    setDraft((d) => ({ ...d, word: w.word }))
                    next()
                  }}
                  aria-pressed={draft.word === w.word}
                  className={`rounded-2xl bg-white px-4 py-6 text-2xl font-bold shadow-sm ${draft.word === w.word ? 'ring-brand ring-4' : ''}`}
                >
                  {w.word}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'why' && (
          <div className="flex flex-col gap-3">
            <p className="text-2xl font-semibold">왜냐하면</p>
            <NotebookInput
              label="왜 그런 마음이 들었는지 쓰는 칸"
              rows={2}
              value={draft.why}
              onChange={(why) => setDraft((d) => ({ ...d, why }))}
            />
            <p className="text-2xl font-semibold">때문이에요.</p>
          </div>
        )}

        {step === 'check' && draft.color && (
          <div className={`rounded-3xl p-6 ${MOODS[draft.color].soft}`}>
            <div className="flex items-center gap-4">
              <Face color={draft.color} size={80} />
              <p className="text-2xl font-bold">{draft.word}</p>
            </div>
            <p className="mt-5 rounded-2xl bg-white p-5 text-3xl leading-relaxed break-keep">
              {sentence}
            </p>
          </div>
        )}
      </section>

      {step !== 'check' && sentence && (
        <p className="rounded-2xl bg-white p-4 text-xl leading-relaxed break-keep text-slate-600">
          <span className="mr-2 font-semibold text-slate-800">지금까지 쓴 글</span>
          {sentence}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-2xl bg-rose-100 p-4 text-xl text-rose-800">
          {error}
        </p>
      )}

      <footer className="flex justify-between gap-4">
        <button
          type="button"
          onClick={prev}
          disabled={stepIndex === 0}
          className="rounded-xl border-2 border-slate-300 bg-white px-6 py-3 text-xl font-semibold disabled:invisible"
        >
          {step === 'check' ? '고치기' : '이전'}
        </button>
        {step === 'check' ? (
          <button
            type="button"
            onClick={finish}
            disabled={saving}
            className="bg-brand rounded-xl px-8 py-3 text-xl font-bold text-white disabled:opacity-50"
          >
            {saving ? '저장하는 중' : '완성'}
          </button>
        ) : (
          <button
            type="button"
            onClick={next}
            disabled={!canGoNext}
            className="bg-brand rounded-xl px-8 py-3 text-xl font-bold text-white disabled:opacity-30"
          >
            {step === 'why' && !draft.why.trim() ? '건너뛰기' : '다음'}
          </button>
        )}
      </footer>
    </main>
  )
}

function ChoiceGrid({
  list,
  selected,
  onPick,
}: {
  list: Choice[]
  selected?: string
  onPick: (id: string) => void
}) {
  return (
    // 4개면 2×2로 놓아 마지막 줄에 하나만 남지 않게 한다.
    <div className={`grid grid-cols-2 gap-4 ${list.length === 4 ? '' : 'sm:grid-cols-3'}`}>
      {list.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onPick(c.id)}
          aria-pressed={selected === c.id}
          className={`flex flex-col items-center gap-2 rounded-3xl border-2 bg-white px-4 py-6 shadow-sm ${selected === c.id ? 'border-brand ring-brand/40 ring-4' : 'border-slate-200'}`}
        >
          <span className="text-6xl" aria-hidden="true">
            {c.icon}
          </span>
          <span className="text-2xl font-bold">{c.label}</span>
        </button>
      ))}
    </div>
  )
}
