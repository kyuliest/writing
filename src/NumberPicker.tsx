import { CLASS_SIZE } from './diary.ts'

/** 첫 화면. 아이가 자기 번호를 눌러 들어간다. */
export default function NumberPicker({ onPick }: { onPick: (n: number) => void }) {
  const numbers = Array.from({ length: CLASS_SIZE }, (_, i) => i + 1)
  return (
    <main className="flex h-full flex-col items-center justify-center gap-10 px-16">
      <header className="text-center">
        <h1 className="text-4xl font-bold">겪은 일 쓰기</h1>
        <p className="mt-3 text-2xl text-slate-600">내 번호를 눌러 주세요.</p>
      </header>
      <div className="grid w-full max-w-5xl grid-cols-10 gap-4">
        {numbers.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPick(n)}
            className="hover:border-brand focus-visible:outline-brand aspect-square rounded-2xl border-2 border-slate-200 bg-white text-4xl font-bold shadow-sm focus-visible:outline-4 active:scale-95"
          >
            {n}
          </button>
        ))}
      </div>
    </main>
  )
}
