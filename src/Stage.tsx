import { useEffect, useState, type ReactNode } from 'react'

/** 화면은 가로 태블릿 크기로 만든다. 기기 화면에 맞춰 이 틀 전체를 키우거나 줄인다. */
export const STAGE_W = 1280
export const STAGE_H = 720

function fitScale() {
  return Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)
}

/**
 * 가로 화면 틀. 어떤 기기에서 열어도 모든 것이 한 화면에 보이도록,
 * 1280×720 틀을 화면 가운데에 놓고 크기를 맞춘다(스크롤 없음).
 * 가로로 든 태블릿에서는 거의 원래 크기라 공책 칸이 1cm에 가깝다.
 */
export default function Stage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(fitScale)

  useEffect(() => {
    const onResize = () => setScale(fitScale())
    window.addEventListener('resize', onResize)
    window.visualViewport?.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden">
      {/* 틀이 화면보다 커도 가운데에 오도록 화면 한가운데를 기준으로 옮기고 줄인다. */}
      <div
        className="absolute top-1/2 left-1/2 overflow-hidden"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  )
}
