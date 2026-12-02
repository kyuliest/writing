import { MOODS, type MoodColor } from './diary.ts'

/**
 * 감정 표정. 낱말마다 눈·눈썹·입·덧그림(눈물, 땀 등)을 골라 새로 그린다.
 * 선생님이 준 무드미터 그림을 베끼지 않고, 같은 감정을 나타내도록 이 앱에서 따로 그렸다.
 */

const INK = '#2f2a28'
const WATER = '#bfe3ff'
const PINK = '#ff8fab'

type Eyes =
  | 'dot'
  | 'wide'
  | 'happy'
  | 'closed'
  | 'down'
  | 'half'
  | 'side'
  | 'squeeze'
  | 'heart'
  | 'star'
  | 'x'
type Brows = 'none' | 'angry' | 'worried' | 'raised' | 'firm'
type Mouth =
  | 'smile'
  | 'big'
  | 'laugh'
  | 'grin'
  | 'open'
  | 'gasp'
  | 'small'
  | 'flat'
  | 'frown'
  | 'wavy'
  | 'pout'
  | 'teeth'
  | 'sigh'
type Extra =
  | 'tear'
  | 'tears'
  | 'sweat'
  | 'anger'
  | 'blush'
  | 'sparkle'
  | 'heart'
  | 'zzz'
  | 'scribble'
  | 'gloom'
  | 'puff'
  | 'tired'
  | 'note'

type Expression = { eyes: Eyes; brows?: Brows; mouth: Mouth; extras?: Extra[] }

/** 색만 고르고 아직 낱말을 고르지 않았을 때(마음 색 버튼)의 표정 */
const BY_COLOR: Record<MoodColor, Expression> = {
  red: { eyes: 'dot', brows: 'angry', mouth: 'frown' },
  yellow: { eyes: 'dot', mouth: 'big' },
  blue: { eyes: 'dot', mouth: 'frown', extras: ['tear'] },
  green: { eyes: 'dot', mouth: 'smile' },
}

/** 감정 낱말마다의 표정 */
const BY_WORD: Record<string, Expression> = {
  // 빨강
  분노하다: { eyes: 'dot', brows: 'angry', mouth: 'teeth', extras: ['anger'] },
  '스트레스 받다': { eyes: 'squeeze', brows: 'worried', mouth: 'wavy', extras: ['scribble'] },
  '신경질이 나다': { eyes: 'half', brows: 'angry', mouth: 'flat', extras: ['anger'] },
  겁나다: { eyes: 'wide', brows: 'worried', mouth: 'gasp', extras: ['sweat'] },
  화나다: { eyes: 'dot', brows: 'angry', mouth: 'frown', extras: ['puff'] },
  밉다: { eyes: 'side', brows: 'angry', mouth: 'pout' },
  걱정하다: { eyes: 'dot', brows: 'worried', mouth: 'wavy', extras: ['sweat'] },
  '짜증이 나다': { eyes: 'half', brows: 'angry', mouth: 'wavy', extras: ['scribble'] },
  불안하다: { eyes: 'side', brows: 'worried', mouth: 'small', extras: ['sweat', 'tired'] },
  // 노랑
  들뜨다: { eyes: 'happy', mouth: 'smile', extras: ['blush', 'note'] },
  신나다: { eyes: 'happy', mouth: 'laugh', extras: ['sparkle'] },
  벅차오르다: { eyes: 'star', mouth: 'big', extras: ['sparkle'] },
  용감하다: { eyes: 'dot', brows: 'firm', mouth: 'smile', extras: ['sparkle'] },
  기쁘다: { eyes: 'happy', mouth: 'grin' },
  감격하다: { eyes: 'happy', mouth: 'open', extras: ['tears', 'blush'] },
  자랑스럽다: { eyes: 'closed', brows: 'raised', mouth: 'smile', extras: ['sparkle'] },
  재미있다: { eyes: 'squeeze', mouth: 'laugh' },
  행복하다: { eyes: 'heart', mouth: 'smile', extras: ['blush'] },
  // 파랑
  서운하다: { eyes: 'down', brows: 'worried', mouth: 'pout' },
  부럽다: { eyes: 'side', brows: 'raised', mouth: 'small' },
  지루하다: { eyes: 'half', mouth: 'flat', extras: ['zzz'] },
  외롭다: { eyes: 'dot', brows: 'worried', mouth: 'small', extras: ['tear'] },
  슬프다: { eyes: 'down', brows: 'worried', mouth: 'frown', extras: ['tear'] },
  지치다: { eyes: 'x', mouth: 'wavy', extras: ['sweat'] },
  절망하다: { eyes: 'wide', brows: 'worried', mouth: 'open', extras: ['tears', 'gloom'] },
  우울하다: { eyes: 'half', brows: 'worried', mouth: 'frown', extras: ['gloom'] },
  '기운 빠지다': { eyes: 'down', mouth: 'sigh', extras: ['tired'] },
  // 초록
  미안하다: { eyes: 'down', brows: 'worried', mouth: 'wavy', extras: ['sweat', 'blush'] },
  만족하다: { eyes: 'happy', mouth: 'smile', extras: ['blush'] },
  사랑하다: { eyes: 'heart', mouth: 'smile', extras: ['heart'] },
  차분하다: { eyes: 'closed', mouth: 'small' },
  편안하다: { eyes: 'closed', mouth: 'smile', extras: ['zzz'] },
  감사하다: { eyes: 'happy', brows: 'raised', mouth: 'smile', extras: ['blush', 'sparkle'] },
  흐뭇하다: { eyes: 'dot', mouth: 'smile', extras: ['blush'] },
  평화롭다: { eyes: 'closed', mouth: 'smile', extras: ['note'] },
  안도하다: { eyes: 'down', brows: 'raised', mouth: 'smile', extras: ['puff'] },
}

const line = { stroke: INK, strokeWidth: 5, strokeLinecap: 'round', fill: 'none' } as const

function Eye({ kind, x, side }: { kind: Eyes; x: number; side: -1 | 1 }) {
  const y = 45
  switch (kind) {
    case 'dot':
      return <circle cx={x} cy={y} r={5.5} fill={INK} />
    case 'wide':
      return (
        <>
          <circle cx={x} cy={y} r={8.5} fill="#fff" stroke={INK} strokeWidth={3} />
          <circle cx={x} cy={y} r={4} fill={INK} />
        </>
      )
    case 'happy':
      return <path d={`M${x - 7} ${y + 3} Q${x} ${y - 7} ${x + 7} ${y + 3}`} {...line} />
    case 'closed':
      return <path d={`M${x - 7} ${y} L${x + 7} ${y}`} {...line} />
    case 'down':
      // 바깥 눈꼬리가 처진 눈(시무룩)
      return <path d={`M${x + 7 * side} ${y - 2} L${x - 7 * side} ${y + 3}`} {...line} />
    case 'half':
      return (
        <>
          <path d={`M${x - 7} ${y - 1} L${x + 7} ${y - 1}`} {...line} />
          <path d={`M${x - 5} ${y} A5 5 0 0 0 ${x + 5} ${y} Z`} fill={INK} />
        </>
      )
    case 'side':
      return <circle cx={x + 4} cy={y} r={5} fill={INK} />
    case 'squeeze':
      return (
        <path
          d={`M${x - 6 * side} ${y - 6} L${x + 5 * side} ${y} L${x - 6 * side} ${y + 6}`}
          {...line}
        />
      )
    case 'heart':
      return (
        <path
          d={`M${x} ${y + 7} C${x - 11} ${y - 1} ${x - 6} ${y - 9} ${x} ${y - 3} C${x + 6} ${y - 9} ${x + 11} ${y - 1} ${x} ${y + 7} Z`}
          fill="#e0245e"
        />
      )
    case 'star':
      return (
        <path
          d={`M${x} ${y - 9} L${x + 2.5} ${y - 2.5} L${x + 9} ${y} L${x + 2.5} ${y + 2.5} L${x} ${y + 9} L${x - 2.5} ${y + 2.5} L${x - 9} ${y} L${x - 2.5} ${y - 2.5} Z`}
          fill={INK}
        />
      )
    case 'x':
      return (
        <path
          d={`M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x + 6} ${y - 6} L${x - 6} ${y + 6}`}
          {...line}
        />
      )
  }
}

function Brow({ kind }: { kind: Brows }) {
  switch (kind) {
    case 'none':
      return null
    case 'angry':
      return <path d="M26 30 L43 37 M74 30 L57 37" {...line} />
    case 'worried':
      return <path d="M27 36 L43 30 M73 36 L57 30" {...line} />
    case 'raised':
      return <path d="M28 32 Q35 25 43 31 M72 32 Q65 25 57 31" {...line} />
    case 'firm':
      return <path d="M27 31 L43 34 M73 31 L57 34" {...line} strokeWidth={6} />
  }
}

function Mouth({ kind }: { kind: Mouth }) {
  switch (kind) {
    case 'smile':
      return <path d="M36 63 Q50 75 64 63" {...line} />
    case 'big':
      return <path d="M31 60 Q50 86 69 60 Z" fill={INK} />
    case 'laugh':
      return (
        <>
          <path d="M30 59 Q50 88 70 59 Z" fill={INK} />
          <ellipse cx="50" cy="74" rx="8" ry="4.5" fill={PINK} />
        </>
      )
    case 'grin':
      return (
        <>
          <path
            d="M32 60 Q50 82 68 60 Z"
            fill="#fff"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path d="M33 63 L67 63" stroke={INK} strokeWidth={2} />
        </>
      )
    case 'open':
      return <ellipse cx="50" cy="68" rx="8" ry="9" fill={INK} />
    case 'gasp':
      return <ellipse cx="50" cy="68" rx="5.5" ry="7.5" fill={INK} />
    case 'small':
      return <path d="M45 67 L55 67" {...line} />
    case 'flat':
      return <path d="M37 67 L63 67" {...line} />
    case 'frown':
      return <path d="M36 73 Q50 61 64 73" {...line} />
    case 'wavy':
      return <path d="M35 68 Q40 63 45 68 T55 68 T65 68" {...line} strokeWidth={4} />
    case 'pout':
      return <path d="M42 71 Q50 65 58 71" {...line} />
    case 'teeth':
      return (
        <>
          <rect
            x="34"
            y="60"
            width="32"
            height="13"
            rx="4"
            fill="#fff"
            stroke={INK}
            strokeWidth={4}
          />
          <path d="M42 60 L42 73 M50 60 L50 73 M58 60 L58 73" stroke={INK} strokeWidth={2} />
        </>
      )
    case 'sigh':
      return <circle cx="50" cy="68" r="4.5" fill="none" stroke={INK} strokeWidth={4} />
  }
}

function ExtraMark({ kind }: { kind: Extra }) {
  switch (kind) {
    case 'tear':
      return (
        <path
          d="M66 54 Q71 63 66 67 Q61 63 66 54 Z"
          fill={WATER}
          stroke="#5aa8e0"
          strokeWidth={1.5}
        />
      )
    case 'tears':
      return (
        <path
          d="M34 53 Q39 62 34 66 Q29 62 34 53 Z M66 53 Q71 62 66 66 Q61 62 66 53 Z"
          fill={WATER}
          stroke="#5aa8e0"
          strokeWidth={1.5}
        />
      )
    case 'sweat':
      return (
        <path
          d="M80 20 Q87 31 80 35 Q73 31 80 20 Z"
          fill={WATER}
          stroke="#5aa8e0"
          strokeWidth={1.5}
        />
      )
    case 'anger':
      return (
        <path
          d="M74 12 Q78 17 74 22 M88 12 Q84 17 88 22 M76 10 Q81 14 86 10 M76 24 Q81 20 86 24"
          stroke="#b3122e"
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
      )
    case 'blush':
      return (
        <>
          <ellipse cx="25" cy="58" rx="7" ry="4" fill={PINK} opacity={0.7} />
          <ellipse cx="75" cy="58" rx="7" ry="4" fill={PINK} opacity={0.7} />
        </>
      )
    case 'sparkle':
      return (
        <path
          d="M84 10 L86 16 L92 18 L86 20 L84 26 L82 20 L76 18 L82 16 Z M15 22 L16.5 26 L20 27.5 L16.5 29 L15 33 L13.5 29 L10 27.5 L13.5 26 Z"
          fill="#fff"
          stroke={INK}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      )
    case 'heart':
      return (
        <path
          d="M84 26 C74 18 78 8 84 14 C90 8 94 18 84 26 Z"
          fill="#e0245e"
          stroke="#fff"
          strokeWidth={1.5}
        />
      )
    case 'zzz':
      return (
        <path
          d="M74 10 L84 10 L74 20 L84 20 M86 24 L92 24 L86 30 L92 30"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )
    case 'scribble':
      return (
        <path
          d="M30 14 C36 4 44 20 50 10 C56 2 62 20 70 12 C74 8 66 4 60 10"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="none"
        />
      )
    case 'gloom':
      return (
        <path
          d="M38 10 L38 22 M50 8 L50 22 M62 10 L62 22"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={0.55}
        />
      )
    case 'puff':
      return (
        <path
          d="M72 74 Q80 70 84 76 Q90 74 90 80 Q84 86 76 82 Q70 82 72 74 Z"
          fill="#fff"
          opacity={0.9}
        />
      )
    case 'tired':
      return (
        <path
          d="M30 53 Q36 56 42 53 M58 53 Q64 56 70 53"
          stroke={INK}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
          opacity={0.6}
        />
      )
    case 'note':
      return (
        <path
          d="M80 24 L80 10 L90 8 L90 21 M80 24 a3.5 3 0 1 1 -0.1 0 M90 21 a3.5 3 0 1 1 -0.1 0"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinecap="round"
          fill={INK}
        />
      )
  }
}

/**
 * 감정 표정. word를 주면 그 낱말의 표정, 없으면 색의 기본 표정을 그린다.
 * 달력, 일기 보기, 마음 색·낱말 버튼에서 쓴다.
 */
export default function Face({
  color,
  word,
  size = 48,
}: {
  color: MoodColor
  word?: string
  size?: number
}) {
  const ex = (word && BY_WORD[word]) || BY_COLOR[color]
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={`${word ?? MOODS[color].name} 표정`}
      overflow="visible"
    >
      <circle cx="50" cy="50" r="46" fill={`var(--color-mood-${color})`} />
      <Brow kind={ex.brows ?? 'none'} />
      <Eye kind={ex.eyes} x={36} side={1} />
      <Eye kind={ex.eyes} x={64} side={-1} />
      <Mouth kind={ex.mouth} />
      {ex.extras?.map((e) => (
        <ExtraMark key={e} kind={e} />
      ))}
    </svg>
  )
}
