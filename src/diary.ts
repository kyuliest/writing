/** 일기 쓰기에 쓰는 선택지와, 고른 것을 이어 붙여 완성 문장을 만드는 규칙. */

/** 우리 반 인원수. 번호 버튼이 1번부터 이 수만큼 나온다. */
export const CLASS_SIZE = 20

export type Choice = {
  id: string
  /** 버튼에 보이는 말 */
  label: string
  /** 문장에 들어갈 때의 말(조사까지 붙임) */
  phrase: string
  icon: string
}

export const WHEN: Choice[] = [
  { id: 'morning', label: '아침', phrase: '아침에', icon: '🌅' },
  { id: 'class', label: '수업 시간', phrase: '수업 시간에', icon: '📚' },
  { id: 'break', label: '쉬는 시간', phrase: '쉬는 시간에', icon: '🔔' },
  { id: 'lunch', label: '점심시간', phrase: '점심시간에', icon: '🍚' },
  { id: 'after', label: '학교 끝나고', phrase: '학교 끝나고', icon: '🎒' },
  { id: 'evening', label: '저녁', phrase: '저녁에', icon: '🌙' },
]

export const WHERE: Choice[] = [
  { id: 'classroom', label: '교실', phrase: '교실에서', icon: '🏫' },
  { id: 'playground', label: '운동장', phrase: '운동장에서', icon: '⚽' },
  { id: 'library', label: '도서관', phrase: '도서관에서', icon: '📖' },
  { id: 'park', label: '놀이터', phrase: '놀이터에서', icon: '🛝' },
  { id: 'home', label: '집', phrase: '집에서', icon: '🏠' },
  { id: 'outside', label: '밖', phrase: '밖에서', icon: '🌳' },
]

export const WHO: Choice[] = [
  { id: 'alone', label: '혼자', phrase: '혼자', icon: '🙋' },
  { id: 'friend', label: '친구', phrase: '친구랑', icon: '🧒' },
  { id: 'family', label: '가족', phrase: '가족이랑', icon: '👨‍👩‍👧' },
  { id: 'sibling', label: '형제', phrase: '형제랑', icon: '👫' },
  { id: 'teacher', label: '선생님', phrase: '선생님이랑', icon: '🧑‍🏫' },
  { id: 'pet', label: '반려동물', phrase: '반려동물이랑', icon: '🐶' },
]

export type MoodColor = 'red' | 'yellow' | 'blue' | 'green'

export type MoodWord = {
  word: string
  /** 「정말 ○○.」 문장에 들어갈 지난 일 모양 */
  past: string
}

export type Mood = {
  name: string
  hint: string
  /** Tailwind class. 클래스 이름을 이어 붙여 만들면 Tailwind가 찾지 못해서 통째로 적는다. */
  bg: string
  soft: string
  words: MoodWord[]
}

/** 무드미터 네 칸. 위는 기운이 많은 마음, 아래는 기운이 적은 마음이다. */
export const MOOD_ORDER: MoodColor[] = ['red', 'yellow', 'blue', 'green']

export const MOODS: Record<MoodColor, Mood> = {
  red: {
    name: '빨강',
    hint: '화나거나 걱정돼서 마음이 쿵쾅거려요',
    bg: 'bg-mood-red',
    soft: 'bg-mood-red-soft',
    words: [
      { word: '화나다', past: '화났다' },
      { word: '짜증 나다', past: '짜증 났다' },
      { word: '걱정되다', past: '걱정됐다' },
      { word: '무섭다', past: '무서웠다' },
      { word: '억울하다', past: '억울했다' },
      { word: '답답하다', past: '답답했다' },
    ],
  },
  yellow: {
    name: '노랑',
    hint: '신나고 기분이 좋아서 힘이 나요',
    bg: 'bg-mood-yellow',
    soft: 'bg-mood-yellow-soft',
    words: [
      { word: '기쁘다', past: '기뻤다' },
      { word: '신나다', past: '신났다' },
      { word: '설레다', past: '설렜다' },
      { word: '뿌듯하다', past: '뿌듯했다' },
      { word: '재미있다', past: '재미있었다' },
      { word: '자랑스럽다', past: '자랑스러웠다' },
    ],
  },
  blue: {
    name: '파랑',
    hint: '슬프거나 힘이 없어요',
    bg: 'bg-mood-blue',
    soft: 'bg-mood-blue-soft',
    words: [
      { word: '슬프다', past: '슬펐다' },
      { word: '속상하다', past: '속상했다' },
      { word: '서운하다', past: '서운했다' },
      { word: '외롭다', past: '외로웠다' },
      { word: '심심하다', past: '심심했다' },
      { word: '피곤하다', past: '피곤했다' },
    ],
  },
  green: {
    name: '초록',
    hint: '편안하고 마음이 차분해요',
    bg: 'bg-mood-green',
    soft: 'bg-mood-green-soft',
    words: [
      { word: '편안하다', past: '편안했다' },
      { word: '행복하다', past: '행복했다' },
      { word: '고맙다', past: '고마웠다' },
      { word: '다행이다', past: '다행이었다' },
      { word: '차분하다', past: '차분했다' },
      { word: '만족스럽다', past: '만족스러웠다' },
    ],
  },
}

/** 저장되는 일기 한 편. 교사용 표에서는 이 한 편이 한 행이 된다. */
export type Entry = {
  date: string
  number: number
  when: string
  where: string
  who: string
  what: string
  color: MoodColor
  word: string
  why: string
  /** 이어 붙여 완성한 문장 */
  sentence: string
  savedAt: string
}

export type Draft = {
  when?: string
  where?: string
  who?: string
  what: string
  color?: MoodColor
  word?: string
  why: string
}

export function findChoice(list: Choice[], id?: string) {
  return list.find((c) => c.id === id)
}

function findPast(color?: MoodColor, word?: string) {
  if (!color || !word) return ''
  return MOODS[color].words.find((w) => w.word === word)?.past ?? ''
}

function closeSentence(text: string) {
  const t = text.trim()
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}

/** 아이가 쓴 글은 그대로 두고, 고른 것에 맞춰 조사와 감정 문장만 덧붙인다. */
export function buildSentence(d: Draft) {
  const head = [findChoice(WHEN, d.when), findChoice(WHERE, d.where), findChoice(WHO, d.who)]
    .map((c) => c?.phrase)
    .filter(Boolean)
    .join(' ')
  const first = closeSentence([head, d.what.trim()].filter(Boolean).join(' '))
  const past = findPast(d.color, d.word)
  const feel = past ? `정말 ${past}.` : ''
  const why = d.why.trim().replace(/[.!?]$/, '')
  const reason = why ? `왜냐하면 ${why} 때문이다.` : ''
  return [first, feel, reason].filter(Boolean).join(' ')
}
