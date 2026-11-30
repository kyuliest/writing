import { MOODS, type MoodColor } from './diary.ts'

const INK = '#2f2a28'

/** 무드미터 색에 맞는 표정. 달력과 일기 보기에서 쓴다. */
export default function Face({ color, size = 48 }: { color: MoodColor; size?: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={`${MOODS[color].name} 표정`}
    >
      <circle cx="50" cy="50" r="48" fill={`var(--color-mood-${color})`} />
      {color === 'yellow' && (
        <>
          <circle cx="35" cy="40" r="5" fill={INK} />
          <circle cx="65" cy="40" r="5" fill={INK} />
          <path d="M30 56 Q50 86 70 56 Z" fill={INK} />
        </>
      )}
      {color === 'green' && (
        <>
          <circle cx="36" cy="44" r="5" fill={INK} />
          <circle cx="64" cy="44" r="5" fill={INK} />
          <path
            d="M37 62 Q50 72 63 62"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      {color === 'blue' && (
        <>
          <circle cx="36" cy="46" r="5" fill={INK} />
          <circle cx="64" cy="46" r="5" fill={INK} />
          <path
            d="M37 71 Q50 61 63 71"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M68 54 Q72 62 68 66 Q64 62 68 54 Z" fill="#ffffff" opacity="0.9" />
        </>
      )}
      {color === 'red' && (
        <>
          <path
            d="M27 33 L42 39 M73 33 L58 39"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="37" cy="47" r="5" fill={INK} />
          <circle cx="63" cy="47" r="5" fill={INK} />
          <path
            d="M35 72 Q50 60 65 72"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </svg>
  )
}
