// 손글씨 인식(tesseract.js)에 필요한 파일을 public/tesseract/에 복사한다.
// 다른 사이트(CDN)에서 받지 않고 우리 주소에서 내려주려는 것. 아이 글씨는 기기 밖으로 나가지 않는다.
// npm run dev / npm run build 전에 자동으로 실행된다(package.json의 predev, prebuild).
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const out = 'public/tesseract'
mkdirSync(join(out, 'lang'), { recursive: true })

copyFileSync('node_modules/tesseract.js/dist/worker.min.js', join(out, 'worker.min.js'))

// 글자 인식 엔진. 기기에 맞는 것을 고르도록 lstm 판을 모두 복사한다.
const core = 'node_modules/tesseract.js-core'
for (const f of readdirSync(core)) {
  if (/^tesseract-core.*lstm\.wasm(\.js)?$/.test(f) || /^tesseract-core.*lstm\.js$/.test(f)) {
    copyFileSync(join(core, f), join(out, f))
  }
}

// 한국어 데이터(작고 빠른 판)
const lang = 'node_modules/@tesseract.js-data/kor/4.0.0_best_int/kor.traineddata.gz'
if (!existsSync(lang))
  throw new Error(`한국어 인식 데이터가 없습니다: ${lang}. npm ci를 먼저 실행해 주세요.`)
copyFileSync(lang, join(out, 'lang', 'kor.traineddata.gz'))

console.log('손글씨 인식 파일을 public/tesseract/에 준비했습니다.')
