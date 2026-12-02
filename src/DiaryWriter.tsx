import { useState } from 'react'
import {
  FRIEND,
  MOOD_ORDER,
  MOODS,
  OTHER_PLACE,
  WHEN,
  WHERE,
  WHO,
  buildSentence,
  choiceDone,
  findMoodWord,
  findChoice,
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

const STEPS = ['when', 'where', 'who', 'what', 'more', 'color', 'word', 'why', 'check'] as const
type Step = (typeof STEPS)[number]

const QUESTIONS: Record<Step, string> = {
  when: '언제 있었던 일인가요?',
  where: '어디에서 있었던 일인가요?',
  who: '누구와 함께였나요?',
  what: '무슨 일이 있었나요?',
  more: '또 기억에 남는 일은 무엇인가요?',
  color: '그때 마음은 무슨 색이었나요?',
  word: '어떤 마음이었나요?',
  why: '왜 그런 마음이 들었나요?',
  check: '내 일기를 읽어 보세요.',
}

function draftFrom(entry?: Entry): Draft {
  if (!entry) return { what: '', more: '', why: '', whereText: '', whoText: '' }
  const { when, where, whereText, who, whoText, what, more, color, word, why } = entry
  return {
    when,
    where,
    whereText: whereText ?? '',
    who,
    whoText: whoText ?? '',
    what,
    more: more ?? '',
    color,
    word,
    why,
  }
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

  function pick(key: 'when', id: string) {
    setDraft((d) => ({ ...d, [key]: id }))
    next()
  }

  /** 「기타」「친구」처럼 직접 써야 하는 버튼은 바로 넘어가지 않고 쓰는 칸을 보여 준다. */
  function pickWithText(
    key: 'where' | 'who',
    textKey: 'whereText' | 'whoText',
    list: Choice[],
    id: string,
  ) {
    if (findChoice(list, id)?.ask) setDraft((d) => ({ ...d, [key]: id }))
    else {
      setDraft((d) => ({ ...d, [key]: id, [textKey]: '' }))
      next()
    }
  }

  const placeDone = choiceDone(WHERE, draft.where, draft.whereText)
  const companyDone = choiceDone(WHO, draft.who, draft.whoText)

  const canGoNext =
    (step === 'when' && !!draft.when) ||
    (step === 'where' && placeDone) ||
    (step === 'who' && companyDone) ||
    (step === 'what' && draft.what.trim().length > 0) ||
    step === 'more' ||
    (step === 'color' && !!draft.color) ||
    (step === 'word' && !!draft.word) ||
    step === 'why'

  /** 「또 기억에 남는 일」과 「까닭」은 비워 두면 건너뛸 수 있다. */
  const canSkip = (step === 'more' && !draft.more.trim()) || (step === 'why' && !draft.why.trim())

  const past = findMoodWord(draft.color, draft.word)?.past

  function finish() {
    if (!draft.when || !draft.where || !draft.who || !draft.color || !draft.word) return
    if (!placeDone || !companyDone) return
    onDone({
      date,
      number,
      when: draft.when,
      where: draft.where,
      whereText: draft.where === OTHER_PLACE ? draft.whereText.trim() : '',
      who: draft.who,
      whoText: draft.who === FRIEND ? draft.whoText.trim() : '',
      what: draft.what.trim(),
      more: draft.more.trim(),
      color: draft.color,
      word: draft.word,
      why: draft.why.trim(),
      sentence,
      savedAt: new Date().toISOString(),
    })
  }

  return (
    <main className="mx-auto flex h-full max-w-6xl flex-col gap-3 px-10 py-5">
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

      <section className="flex min-h-0 flex-1 flex-col justify-center">
        {step === 'when' && (
          <ChoiceGrid list={WHEN} selected={draft.when} onPick={(id) => pick('when', id)} />
        )}
        {step === 'where' && (
          <WriteInChoice
            list={WHERE}
            selected={draft.where}
            text={draft.whereText}
            onPick={(id) => pickWithText('where', 'whereText', WHERE, id)}
            onText={(whereText) => setDraft((d) => ({ ...d, whereText }))}
          />
        )}
        {step === 'who' && (
          <WriteInChoice
            list={WHO}
            selected={draft.who}
            text={draft.whoText}
            onPick={(id) => pickWithText('who', 'whoText', WHO, id)}
            onText={(whoText) => setDraft((d) => ({ ...d, whoText }))}
          />
        )}

        {step === 'what' && (
          <NotebookInput
            label="무슨 일이 있었는지 쓰는 칸"
            rows={3}
            value={draft.what}
            onChange={(what) => setDraft((d) => ({ ...d, what }))}
          />
        )}

        {step === 'more' && (
          <NotebookInput
            label="또 기억에 남는 일을 쓰는 칸"
            rows={3}
            value={draft.more}
            onChange={(more) => setDraft((d) => ({ ...d, more }))}
          />
        )}

        {step === 'color' && (
          <div className="grid grid-cols-4 gap-4">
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
                <span className="text-lg font-semibold whitespace-pre-line text-slate-900">
                  {MOODS[c].hint}
                </span>
              </button>
            ))}
          </div>
        )}

        {step === 'word' && draft.color && (
          <div className={`rounded-3xl p-5 ${MOODS[draft.color].soft}`}>
            <div className="mx-auto grid max-w-4xl grid-cols-3 gap-3">
              {MOODS[draft.color].words.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => {
                    setDraft((d) => ({ ...d, word: w.word }))
                    next()
                  }}
                  aria-pressed={draft.word === w.word}
                  className={`flex items-center justify-center gap-3 rounded-2xl bg-white px-4 py-2 text-2xl font-bold shadow-sm ${draft.word === w.word ? 'ring-brand ring-4' : ''}`}
                >
                  <Face color={draft.color!} word={w.word} size={56} />
                  {w.word}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'why' && (
          // 「~해서 ○○했다」로 이어지도록, 아이는 앞부분만 쓰고 감정 말은 뒤에 붙여 보여 준다.
          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <p className="text-center text-xl text-slate-500">예: 줄넘기를 열 번 넘어서</p>
            <NotebookInput
              label="왜 그런 마음이 들었는지 쓰는 칸"
              rows={2}
              value={draft.why}
              onChange={(why) => setDraft((d) => ({ ...d, why }))}
            />
            {past && <p className="text-center text-2xl font-semibold">… {past}.</p>}
          </div>
        )}

        {step === 'check' && draft.color && (
          <div className={`rounded-3xl p-6 ${MOODS[draft.color].soft}`}>
            <div className="flex items-center gap-4">
              <Face color={draft.color} word={draft.word} size={80} />
              <p className="text-2xl font-bold">{draft.word}</p>
            </div>
            <p className="mt-5 rounded-2xl bg-white p-5 text-3xl leading-relaxed break-keep">
              {sentence}
            </p>
          </div>
        )}
      </section>

      {/* 높이를 두 줄로 고정해, 글이 길어져도 공책 칸 크기가 바뀌지 않게 한다. 넘치면 앞부분을 줄인다. */}
      {step !== 'check' && sentence && (
        <p className="h-[6.25rem] shrink-0 overflow-hidden rounded-2xl bg-white p-4 text-xl leading-relaxed break-keep text-slate-600">
          <span className="mr-2 font-semibold text-slate-800">지금까지 쓴 글</span>
          {sentence.length > SOFAR_MAX ? `…${sentence.slice(-SOFAR_MAX)}` : sentence}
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
            {canSkip ? '건너뛰기' : '다음'}
          </button>
        )}
      </footer>
    </main>
  )
}

/** 그림 버튼 수에 따른 한 줄 개수. Tailwind가 찾을 수 있게 클래스 이름을 통째로 적는다. */
const COLS_BY_COUNT: Record<number, string> = {
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  9: 'grid-cols-5',
  10: 'grid-cols-5',
}

/** 「지금까지 쓴 글」에 두 줄로 보여 줄 수 있는 글자 수 */
const SOFAR_MAX = 85

function ChoiceGrid({
  list,
  selected,
  onPick,
  compact = false,
}: {
  list: Choice[]
  selected?: string
  onPick: (id: string) => void
  /** 직접 쓰는 칸이 열렸을 때 버튼을 낮게 줄여 공책 자리를 넓힌다. */
  compact?: boolean
}) {
  return (
    // 가로 화면 기준: 3개·4개는 한 줄, 9·10개는 5개씩 두 줄.
    <div className={`grid gap-3 ${COLS_BY_COUNT[list.length] ?? 'grid-cols-3'}`}>
      {list.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onPick(c.id)}
          aria-pressed={selected === c.id}
          className={`flex items-center justify-center gap-2 rounded-3xl border-2 bg-white px-4 shadow-sm ${compact ? 'py-1' : 'flex-col py-3'} ${selected === c.id ? 'border-brand ring-brand/40 ring-4' : 'border-slate-200'}`}
        >
          <span className={compact ? 'text-3xl' : 'text-5xl'} aria-hidden="true">
            {c.icon}
          </span>
          <span className="text-2xl font-bold">{c.label}</span>
        </button>
      ))}
    </div>
  )
}

/** 그림 버튼 + (직접 쓰는 버튼을 골랐으면) 안내와 10칸 공책 한 줄 */
function WriteInChoice({
  list,
  selected,
  text,
  onPick,
  onText,
}: {
  list: Choice[]
  selected?: string
  text: string
  onPick: (id: string) => void
  onText: (text: string) => void
}) {
  const ask = findChoice(list, selected)?.ask
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-4">
      <ChoiceGrid list={list} selected={selected} onPick={onPick} compact={!!ask} />
      {ask && (
        // 안내는 위에, 공책은 그 아래 가운데에 놓는다.
        <div className="flex min-h-0 flex-1 flex-col items-center gap-2">
          <p className="shrink-0 text-center text-2xl font-semibold">{ask}</p>
          <NotebookInput label={ask} rows={1} value={text} onChange={onText} />
        </div>
      )}
    </div>
  )
}
