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
  /** 있으면 이 버튼을 누른 뒤 바로 넘어가지 않고, 이 안내와 함께 직접 쓰는 칸을 보여 준다. */
  ask?: string
}

/** 한글 마지막 글자에 받침이 있는지 */
function hasBatchim(text: string) {
  const code = text.charCodeAt(text.length - 1) - 0xac00
  return code >= 0 && code <= 11171 && code % 28 !== 0
}

export const WHEN: Choice[] = [
  { id: 'morning-activity', label: '아침 활동 시간', phrase: '아침 활동 시간에', icon: '🌅' },
  { id: 'class', label: '수업 시간', phrase: '수업 시간에', icon: '📚' },
  { id: 'break', label: '쉬는 시간', phrase: '쉬는 시간에', icon: '🔔' },
  { id: 'lunch', label: '점심시간', phrase: '점심시간에', icon: '🍚' },
]

export const OTHER_PLACE = 'other'

export const WHERE: Choice[] = [
  { id: 'classroom', label: '교실', phrase: '교실에서', icon: '🏫' },
  { id: 'hallway', label: '복도', phrase: '복도에서', icon: '🚶' },
  { id: 'restroom', label: '화장실', phrase: '화장실에서', icon: '🚻' },
  { id: 'cafeteria', label: '급식실', phrase: '급식실에서', icon: '🍱' },
  { id: 'nurse', label: '보건실', phrase: '보건실에서', icon: '🩹' },
  { id: 'library', label: '도서관', phrase: '도서관에서', icon: '📖' },
  { id: 'welfare', label: '복지실', phrase: '복지실에서', icon: '🧸' },
  { id: 'gym', label: '체육관', phrase: '체육관에서', icon: '🏀' },
  { id: 'playground', label: '운동장', phrase: '운동장에서', icon: '⚽' },
  // 「기타」는 아이가 장소를 직접 쓴다(whereText). 문장에 들어갈 말은 placePhrase가 만든다.
  { id: OTHER_PLACE, label: '기타', phrase: '', icon: '✏️', ask: '어디였는지 써 주세요.' },
]

/** 아이가 쓴 장소에 「에서」를 붙인다. 이미 「에서」로 끝나면 그대로 둔다. */
function placePhrase(text: string) {
  const t = text.trim()
  if (!t) return ''
  return t.endsWith('에서') ? t : `${t}에서`
}

export const FRIEND = 'friend'

export const WHO: Choice[] = [
  { id: 'alone', label: '혼자', phrase: '혼자', icon: '🙋' },
  // 「친구」는 아이가 친구 이름을 직접 쓴다(whoText). 문장에 들어갈 말은 friendPhrase가 만든다.
  { id: FRIEND, label: '친구', phrase: '', icon: '🧒', ask: '친구 이름을 써 주세요.' },
  { id: 'teacher', label: '선생님', phrase: '선생님이랑', icon: '🧑‍🏫' },
]

/**
 * 아이가 쓴 친구 이름에 「랑/이랑」을 붙인다. 받침이 있으면 「이랑」(민준 → 민준이랑), 없으면 「랑」(서아 → 서아랑).
 * 이미 「랑」「하고」「와」「과」로 끝나면 그대로 둔다.
 */
function friendPhrase(text: string) {
  const t = text.trim()
  if (!t) return ''
  if (/(랑|하고|와|과)$/.test(t)) return t
  return hasBatchim(t) ? `${t}이랑` : `${t}랑`
}

export type MoodColor = 'red' | 'yellow' | 'blue' | 'green'

export type MoodWord = {
  word: string
  /** 아이가 쓴 까닭 뒤에 붙는 말. 예: (열 번 넘어서) 「기뻤다」 */
  past: string
  /** 까닭을 건너뛰었을 때 홀로 쓰는 말. 예: 「정말 기뻤다」, 「마음이 차분했다」 */
  alone: string
}

export type Mood = {
  name: string
  /** 마음 색 버튼 설명. 「\n」에서 줄을 바꾼다. */
  hint: string
  /** Tailwind class. 클래스 이름을 이어 붙여 만들면 Tailwind가 찾지 못해서 통째로 적는다. */
  bg: string
  soft: string
  words: MoodWord[]
}

/** 무드미터 네 칸. 위는 기운이 많은 마음, 아래는 기운이 적은 마음이다. */
export const MOOD_ORDER: MoodColor[] = ['red', 'yellow', 'blue', 'green']

/** 감정 낱말은 선생님이 준 무드미터 그림을 따른다(색마다 9개, 그림과 같은 차례). */
export const MOODS: Record<MoodColor, Mood> = {
  red: {
    name: '빨강',
    hint: '긴장되거나\n가슴이 두근거려요',
    bg: 'bg-mood-red',
    soft: 'bg-mood-red-soft',
    words: [
      { word: '분노하다', past: '분노했다', alone: '정말 분노했다' },
      { word: '스트레스 받다', past: '스트레스를 받았다', alone: '스트레스를 많이 받았다' },
      { word: '신경질이 나다', past: '신경질이 났다', alone: '자꾸 신경질이 났다' },
      { word: '겁나다', past: '겁이 났다', alone: '정말 겁이 났다' },
      { word: '화나다', past: '화가 났다', alone: '정말 화가 났다' },
      { word: '밉다', past: '미운 마음이 들었다', alone: '미운 마음이 들었다' },
      { word: '걱정하다', past: '걱정이 되었다', alone: '정말 걱정이 되었다' },
      { word: '짜증이 나다', past: '짜증이 났다', alone: '정말 짜증이 났다' },
      { word: '불안하다', past: '마음이 불안했다', alone: '마음이 불안했다' },
    ],
  },
  yellow: {
    name: '노랑',
    hint: '힘이 나고\n기분이 좋아져요',
    bg: 'bg-mood-yellow',
    soft: 'bg-mood-yellow-soft',
    words: [
      { word: '들뜨다', past: '마음이 들떴다', alone: '마음이 들떴다' },
      { word: '신나다', past: '신났다', alone: '정말 신났다' },
      { word: '벅차오르다', past: '가슴이 벅차올랐다', alone: '가슴이 벅차올랐다' },
      { word: '용감하다', past: '용감한 마음이 들었다', alone: '용감한 마음이 들었다' },
      { word: '기쁘다', past: '기뻤다', alone: '정말 기뻤다' },
      { word: '감격하다', past: '감격했다', alone: '정말 감격했다' },
      { word: '자랑스럽다', past: '내가 자랑스러웠다', alone: '내가 정말 자랑스러웠다' },
      { word: '재미있다', past: '재미있었다', alone: '정말 재미있었다' },
      { word: '행복하다', past: '행복했다', alone: '정말 행복했다' },
    ],
  },
  blue: {
    name: '파랑',
    hint: '기운이 빠지고\n걱정이 돼요',
    bg: 'bg-mood-blue',
    soft: 'bg-mood-blue-soft',
    words: [
      { word: '서운하다', past: '서운했다', alone: '마음이 서운했다' },
      { word: '부럽다', past: '부러웠다', alone: '정말 부러웠다' },
      { word: '지루하다', past: '지루했다', alone: '정말 지루했다' },
      { word: '외롭다', past: '외로웠다', alone: '마음이 외로웠다' },
      { word: '슬프다', past: '슬펐다', alone: '정말 슬펐다' },
      { word: '지치다', past: '지쳤다', alone: '많이 지쳤다' },
      { word: '절망하다', past: '절망했다', alone: '너무 절망했다' },
      { word: '우울하다', past: '마음이 우울했다', alone: '마음이 우울했다' },
      { word: '기운 빠지다', past: '기운이 빠졌다', alone: '기운이 쭉 빠졌다' },
    ],
  },
  green: {
    name: '초록',
    hint: '편안하고\n마음이 따뜻해요',
    bg: 'bg-mood-green',
    soft: 'bg-mood-green-soft',
    words: [
      { word: '미안하다', past: '미안했다', alone: '정말 미안했다' },
      { word: '만족하다', past: '만족스러웠다', alone: '정말 만족스러웠다' },
      { word: '사랑하다', past: '사랑하는 마음이 들었다', alone: '사랑하는 마음이 가득했다' },
      { word: '차분하다', past: '마음이 차분해졌다', alone: '마음이 차분했다' },
      { word: '편안하다', past: '마음이 편안했다', alone: '마음이 편안했다' },
      { word: '감사하다', past: '감사했다', alone: '정말 감사했다' },
      { word: '흐뭇하다', past: '흐뭇했다', alone: '마음이 흐뭇했다' },
      { word: '평화롭다', past: '마음이 평화로웠다', alone: '마음이 평화로웠다' },
      { word: '안도하다', past: '마음이 놓였다', alone: '마음이 놓였다' },
    ],
  },
}

/** 저장되는 일기 한 편. 교사용 표에서는 이 한 편이 한 행이 된다. */
export type Entry = {
  date: string
  number: number
  when: string
  where: string
  /** 「기타」를 고르고 아이가 직접 쓴 장소. 다른 장소를 고르면 빈칸. */
  whereText: string
  who: string
  /** 「친구」를 고르고 아이가 직접 쓴 친구 이름. 다른 것을 고르면 빈칸. */
  whoText: string
  what: string
  /** 「또 기억에 남는 일」. 건너뛰면 빈칸. */
  more: string
  color: MoodColor
  word: string
  /** 그런 마음이 든 까닭. 아이가 「~해서」 꼴로 쓴다. 건너뛰면 빈칸. */
  why: string
  /** 이어 붙여 완성한 문장 */
  sentence: string
  savedAt: string
}

export type Draft = {
  when?: string
  where?: string
  whereText: string
  who?: string
  whoText: string
  what: string
  more: string
  color?: MoodColor
  word?: string
  why: string
}

export function findChoice(list: Choice[], id?: string) {
  return list.find((c) => c.id === id)
}

/** 고른 것이 직접 쓰는 버튼이면, 쓴 글이 있어야 다 고른 것이다. */
export function choiceDone(list: Choice[], id: string | undefined, text: string) {
  if (!id) return false
  return !findChoice(list, id)?.ask || text.trim().length > 0
}

/** 고른 감정 낱말의 문장 끝 모양 */
export function findMoodWord(color?: MoodColor, word?: string) {
  if (!color || !word) return undefined
  return MOODS[color].words.find((w) => w.word === word)
}

function closeSentence(text: string) {
  const t = text.trim()
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}

/**
 * 아이가 쓴 글은 그대로 두고, 고른 것에 맞춰 조사와 감정 문장만 덧붙인다.
 * [언제] [어디서] [누구와] [무슨 일]. [또 기억에 남는 일]. [까닭] [감정 past].
 * 예: 쉬는 시간에 운동장에서 친구랑 줄넘기를 했다. 친구가 박수를 쳐 줬다. 열 번 넘어서 기뻤다.
 * 까닭을 건너뛰면 낱말마다 정한 alone 모양으로 맺는다(「정말 기뻤다.」, 「마음이 차분했다.」).
 */
export function buildSentence(d: Draft) {
  const place =
    d.where === OTHER_PLACE ? placePhrase(d.whereText) : findChoice(WHERE, d.where)?.phrase
  const company = d.who === FRIEND ? friendPhrase(d.whoText) : findChoice(WHO, d.who)?.phrase
  const head = [findChoice(WHEN, d.when)?.phrase, place, company].filter(Boolean).join(' ')
  const first = closeSentence([head, d.what.trim()].filter(Boolean).join(' '))
  const more = closeSentence(d.more)
  const mood = findMoodWord(d.color, d.word)
  const why = d.why.trim().replace(/[.!?]$/, '')
  const feel = !mood ? '' : why ? `${why} ${mood.past}.` : `${mood.alone}.`
  return [first, more, feel].filter(Boolean).join(' ')
}
