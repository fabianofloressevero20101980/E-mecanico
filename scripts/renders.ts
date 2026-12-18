import { createViewer } from '../src/viewer.ts'
const canvas = document.createElement('canvas')
const viewer = createViewer(
  canvas,
  () => {},
  () => {},
  true,
)
export function draw(scene: number, selected: number, exploded: boolean, large = false) {
  const isolate = selected >= 0
  viewer.resize(
    ...(large ? ([1440, 820] as const) : isolate ? ([210, 174] as const) : ([440, 280] as const)),
  )
  viewer.update({ scene, exploded, selected, isolate })
  const ctx = canvas.getContext('webgl2')!
  const buf = new Uint8Array(canvas.width * canvas.height * 4)
  ctx.readPixels(0, 0, canvas.width, canvas.height, ctx.RGBA, ctx.UNSIGNED_BYTE, buf)
  if (!buf.some((v, i) => i % 4 === 3 && v > 0)) throw Error('empty: ' + scene + ' ' + selected)
  const url = canvas.toDataURL('image/webp', 0.94)
  return url.split(',')[1]
}
