import { catalog, originalSlot } from './catalog.ts'
import { legacy } from './domain/legacy.ts'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { assemble } from './mechanics.ts'

type Marker = { x: number; y: number; part: number; ax: number; ay: number }
export type Options = { scene: number; exploded: boolean; selected: number; isolate: boolean }
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const white = 0xffffff
export function createViewer(
  canvas: HTMLCanvasElement,
  pick: (id: number) => void,
  pins: (m: Marker[]) => void,
  studio = false,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: studio,
  })
  renderer.setPixelRatio(studio ? 1 : Math.min(2, window.devicePixelRatio || 1))
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.zoomSpeed = 0.84
  controls.rotateSpeed = 0.75
  controls.minZoom = 0.59
  controls.maxZoom = 3.5
  const env = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer)
  const lightMap = pmrem.fromScene(env, 0.04)
  scene.environment = lightMap.texture
  scene.environmentIntensity = 0.73
  pmrem.dispose()
  env.dispose()
  for (const [color, x, y, z, p] of [
    [0xfff9ea, -1, 6, 3, 2.1],
    [0xbadfff, 0, 3, -4, 3.8],
    [white, 5, -2, 2, 0.61],
  ]) {
    const light = new T.DirectionalLight(color, p)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const ray = new T.Raycaster()
  const root = new T.Group()
  scene.add(root)
  let parts: T.Group[] = [],
    width = 700,
    height = 430
  let state: Options = { scene: -1, exploded: true, isolate: false, selected: -1 }
  let amount = 1,
    target = 1,
    frame = 0,
    last = 0,
    stopped = false,
    dirty = true
  let center = v(),
    span = 1
  function drop() {
    root.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    root.clear()
  }
  function fit() {
    root.position.set(0, 0, 0)
    const bounds = new T.Box3()
    for (const g of parts) {
      g.position.copy(g.userData.rest).addScaledVector(g.userData.shift, amount)
      if (g.visible) bounds.union(g.userData.bounds.clone().translate(g.position))
    }
    center = bounds.getCenter(v())
    const size = bounds.getSize(v()),
      aspect = width / height
    const forward = camera.position.clone().normalize()
    const right = v().crossVectors(camera.up, forward).normalize(),
      up = v().crossVectors(forward, right).normalize()
    function projected(w: T.Vector3) {
      return Math.abs(size.x * w.x) + Math.abs(size.y * w.y) + Math.abs(size.z * w.z)
    }
    // Fit to the default pose, then keep framing constant while the user rotates.
    span =
      Math.max(projected(right) / aspect, projected(up) * (studio ? 1 : height < 400 ? 1.31 : 1.1)) *
      (studio ? 1.055 : 1.025)
    root.position.copy(center).negate()
  }
  function sizeView() {
    const w = (span * width) / height
    camera.left = -w / 2
    camera.right = w / 2
    camera.top = span / 2
    camera.bottom = -span / 2
    camera.updateProjectionMatrix()
  }
  function pose(resetZoom = true) {
    camera.position.copy(
      [
        v(5.5, 4.9, 10),
        v(4.5, 4.8, 11),
        v(5.5, 4.5, 11),
        v(5.3, 4, 10),
        v(5.2, 3.5, 11),
        v(7.5, 3.8, 10),
      ][originalSlot(state.scene)] || v(6, 4, 10),
    )
    if (state.isolate) camera.position.set(7.9, 5, 10)
    camera.position.setLength(28)
    camera.lookAt(0, 0, 0)
    if (resetZoom) camera.zoom = 1
    controls.update()
    fit()
    sizeView()
  }
  function mark() {
    if (studio) return
    if (state.isolate || !state.exploded || amount < 0.98) {
      pins([])
      return
    }
    const data: Marker[] = []
    const spots = [
      [0, 1, 2, 3],
      [0, 2, 4, 5],
      [0, 3, 4, 7],
      [0, 1, 3, 4],
      [0, 3, 6, 7],
      [0, 2, 3, 7],
    ][originalSlot(state.scene)]
    for (const ordinal of spots) {
      const part = catalog[state.scene].items.findIndex(
        (i) => i.id === legacy[originalSlot(state.scene)].parts[ordinal],
      )
      const a = new T.Box3().setFromObject(parts[part]).getCenter(v())
      if (catalog[state.scene].id === 'filter') {
        if (ordinal === 0) a.add(v(-0.53, 0.61, 0.92))
        if (ordinal === 1) a.add(v(0.01, 0.6, 0.685))
        if (ordinal === 2) a.add(v(0.13, 0.41, 0.69))
        if (ordinal === 3) a.add(v(0, -0.96, 0.6))
      }
      a.project(camera)
      const ax = (a.x + 1) * width * 0.5,
        ay = (1 - a.y) * height * 0.5
      const mobile = width < 540,
        dir =
          (ordinal === 3 && catalog[state.scene].id === 'filter') ||
          (ay > height * 0.55 && catalog[state.scene].id !== 'filter')
            ? 1
            : -1
      const y = Math.min(
        height - 74,
        Math.max(74, ay + dir * Math.min(mobile ? 54 : 83, height * 0.167)),
      )
      const x = Math.min(width - 21, Math.max(21, ax + (part % 2 ? -1 : 1) * (mobile ? 8 : 21)))
      if (
        ax < 0 ||
        ax > width ||
        ay < 0 ||
        ay > height ||
        data.some((m) => Math.hypot(m.x - x, m.y - y) < 38)
      )
        continue
      data.push({ x, y, part, ax, ay })
    }
    pins(data)
  }
  function render() {
    renderer.render(scene, camera)
    mark()
    dirty = false
  }
  function tick(now: number) {
    frame = 0
    if (stopped) return
    if (amount !== target) {
      const t = Math.min(1, Math.max(0.05, (now - last) / 64))
      amount += (target - amount) * t
      if (Math.abs(amount - target) < 0.008) amount = target
      fit()
      sizeView()
      dirty = true
    }
    if (dirty && state.scene >= 0) render()
    last = now
    if (amount !== target) schedule()
  }
  function schedule() {
    dirty = true
    if (!studio && !frame && !stopped) frame = requestAnimationFrame(tick)
  }
  function resize(w: number, h: number) {
    width = Math.max(1, w)
    height = Math.max(1, h)
    renderer.setSize(width, height, false)
    if (parts.length) {
      fit()
      sizeView()
      schedule()
    }
  }
  function update(next: Options) {
    const change = next.scene !== state.scene
    if (change) {
      drop()
      parts = assemble(next.scene)
      for (const part of parts) {
        part.position.set(0, 0, 0)
        part.userData.bounds = new T.Box3().setFromObject(part, true)
        root.add(part)
        for (const child of part.children) {
          const g = child as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
          g.material = g.material.clone()
        }
      }
    }
    const reframe =
      change || state.isolate !== next.isolate || (next.isolate && state.selected !== next.selected)
    const transition = state.exploded !== next.exploded
    state = next
    parts.forEach((g, i) => {
      g.visible = !next.isolate || i === next.selected
      for (const obj of g.children) {
        const m = (obj as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material
        m.emissive.set(i === next.selected && !next.isolate ? 0x006a55 : 0)
        m.emissiveIntensity = 0.85
      }
    })
    target = next.exploded ? 1 : 0
    if (studio || reframe || matchMedia('(prefers-reduced-motion: reduce)').matches) amount = target
    if (reframe || transition) pose()
    if (studio) render()
    else schedule()
  }
  let down: T.Vector2 | undefined,
    active = 0
  function start(e: PointerEvent) {
    active++
    down = active === 1 ? new T.Vector2(e.clientX, e.clientY) : undefined
  }
  function up(e: PointerEvent) {
    active = Math.max(0, active - 1)
    if (
      state.isolate ||
      !down ||
      Math.hypot(down.x - e.clientX, down.y - e.clientY) > 5 ||
      e.type === 'pointercancel'
    )
      return
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2((2 * (e.clientX - r.left)) / r.width - 1, 1 - (2 * (e.clientY - r.top)) / r.height),
      camera,
    )
    const hit = ray.intersectObjects(
      parts.filter((p) => p.visible),
      true,
    )[0]
    if (hit) pick(parts.findIndex((p) => p.userData.id === hit.object.parent!.userData.id))
  }
  controls.addEventListener('change', schedule)
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  function zoom(ratio: number) {
    camera.zoom = Math.max(0.59, Math.min(3.5, camera.zoom * ratio))
    sizeView()
    schedule()
  }
  function reset() {
    pose()
    schedule()
  }
  function rotate() {
    camera.position.applyAxisAngle(v(0, 1, 0), Math.PI / 6)
    controls.update()
    schedule()
  }
  function dispose() {
    stopped = true
    cancelAnimationFrame(frame)
    controls.dispose()
    canvas.removeEventListener('pointerdown', start)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointercancel', up)
    drop()
    lightMap.dispose()
    renderer.dispose()
  }
  return { update, resize, dispose, zoom, reset, rotate }
}
