import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as T from 'three'
export function inspect(data: ArrayBuffer) {
  const view = new DataView(data)
  const binary = view.byteLength > 20 && view.getUint32(0, true) === 0x46546c67
  if (
    binary &&
    (view.getUint32(4, true) !== 2 ||
      view.getUint32(8, true) !== view.byteLength ||
      view.getUint32(16, true) !== 0x4e4f534a)
  )
    throw Error('GLB inválido.')
  const json = JSON.parse(
    new TextDecoder().decode(binary ? data.slice(20, 20 + view.getUint32(12, true)) : data),
  )
  if (json.asset?.version !== '2.0') throw Error('Use glTF 2.0.')
  for (const item of [...(json.buffers ?? []), ...(json.images ?? [])]) {
    if (
      item.uri !== undefined &&
      !/^data:(application\/(octet-stream|gltf-buffer)|image\/(png|jpeg|webp));base64,/i.test(item.uri)
    )
      throw Error('Recursos externos bloqueados. Exporte o arquivo com dados incorporados.')
  }
  if (
    !json.meshes?.length ||
    json.meshes.length > 1000 ||
    json.nodes?.length > 4000 ||
    json.accessors?.some((a: { count: number }) => a.count > 3000000)
  )
    throw Error('Modelo vazio ou muito complexo.')
}
function dispose(root: T.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    o.geometry.dispose()
    for (const mat of [o.material].flat()) {
      for (const v of Object.values(mat))
        if (v instanceof T.Texture) {
          v.image?.close?.()
          v.dispose()
        }
      mat.dispose()
    }
  })
}
export async function show(data: ArrayBuffer, canvas: HTMLCanvasElement, cancel: AbortSignal) {
  inspect(data)
  const manager = new T.LoadingManager()
  manager.setURLModifier((url) => {
    if (!/^(blob:|data:)/i.test(url)) throw Error('Fonte externa bloqueada')
    return url
  })
  const { scene: model } = await new GLTFLoader(manager).parseAsync(data, '')
  if (cancel.aborted) {
    dispose(model)
    return
  }
  const box = new T.Box3().setFromObject(model)
  const extent = box.getSize(new T.Vector3()).length()
  if (!Number.isFinite(extent) || extent <= 0) {
    dispose(model)
    throw Error('Geometria inválida.')
  }
  model.position.sub(box.getCenter(new T.Vector3()))
  const root = new T.Group()
  root.add(model)
  root.scale.setScalar(2 / extent)
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xffffff, 3)
  sun.position.set(1, 3, 4)
  scene.add(root, sun, new T.HemisphereLight(0xffffff, 0x849ab2, 2))
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const camera = new T.PerspectiveCamera(42, 1, 0.01, 100)
  camera.position.set(1.7, 1.3, 2.7)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enablePan = false
  orbit.update()
  orbit.saveState()
  function draw() {
    const w = Math.max(canvas.clientWidth, 1),
      h = Math.max(canvas.clientHeight, 1)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const observer = new ResizeObserver(draw)
  observer.observe(canvas)
  orbit.addEventListener('change', draw)
  cancel.addEventListener(
    'abort',
    () => {
      observer.disconnect()
      orbit.dispose()
      renderer.dispose()
      dispose(model)
    },
    { once: true },
  )
  draw()
  return () => orbit.reset()
}
