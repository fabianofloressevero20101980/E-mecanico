// Geometrias didáticas próprias, sem escala, tolerâncias ou aplicação comercial.
import { legacy } from './domain/legacy.ts'
import { catalog, originalSlot } from './catalog.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Point = [number, number, number]
type Body = T.Group
const { PI, sin, cos } = Math,
  TAU = 2 * PI
const finish = (color: number, metalness = 0.1, roughness = 0.42) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide })
const graphite = finish(0x273440, 0.38, 0.35),
  rubber = finish(0x141b24, 0.06, 0.55),
  dark = finish(0x0e141b, 0.15),
  steel = finish(0xc5cfd7, 0.82, 0.29),
  alloy = finish(0x899aa7, 0.68, 0.38),
  black = finish(0x202c38, 0.22, 0.38),
  orange = finish(0xff8416, 0.12, 0.43),
  red = finish(0xc43e28),
  teal = finish(0x00a89a, 0.32),
  gold = finish(0xc98839, 0.65),
  white = finish(0xe4e5e3)
function mesh(p: Body, geo: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  p.add(m)
  return m
}
function box(
  p: Body,
  m: T.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  r = 0.02,
) {
  return mesh(p, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
}
function rod(
  p: Body,
  m: T.Material,
  r: number,
  h: number,
  x: number,
  y: number,
  z: number,
  axis = 'x',
  n = 48,
) {
  const v = mesh(p, new T.CylinderGeometry(r, r, h, n), m, x, y, z)
  if (axis === 'x') v.rotation.z = -PI / 2
  if (axis === 'z') v.rotation.x = PI / 2
  return v
}
function ring(p: Body, m: T.Material, r: number, t: number, x: number, y = 0, z = 0, axis = 'x') {
  const v = mesh(p, new T.TorusGeometry(r, t, 12, 80), m, x, y, z)
  if (axis === 'x') v.rotation.y = PI / 2
  if (axis === 'y') v.rotation.x = PI / 2
  return v
}
// Closed radial profile with independent inner and outer diameters.
function shell(p: Body, m: T.Material, profile: number[][], x = 0, y = 0, z = 0, axis = 'x', n = 96) {
  const geo = new T.LatheGeometry(
    profile.map(([a, r]) => new T.Vector2(r, a)),
    n,
  )
  const v = mesh(p, geo, m, x, y, z)
  if (axis === 'x') v.rotation.z = -PI / 2
  if (axis === 'z') v.rotation.x = PI / 2
  return v
}
function tube(
  p: Body,
  m: T.Material,
  r: number,
  l: number,
  x = 0,
  y = 0,
  z = 0,
  axis = 'x',
  th = 0.045,
) {
  const a = l / 2,
    b = Math.min(0.015, th / 3, l / 4)
  shell(
    p,
    m,
    [
      [-a, r - b],
      [-a + b, r],
      [a - b, r],
      [a, r - b],
      [a, r - th],
      [-a, r - th],
      [-a, r - b],
    ],
    x,
    y,
    z,
    axis,
  )
}
function hose(p: Body, m: T.Material, r: number, ...pts: Point[]) {
  mesh(
    p,
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), 44, r, 20, false),
    m,
  )
}
function assembly() {
  const parts: T.Group[] = []
  function component(at: Point, offset: Point = [0, 0, 0]) {
    const g = new T.Group()
    g.userData = { rest: new T.Vector3(...at), shift: new T.Vector3(...offset), id: parts.length }
    g.position.copy(g.userData.rest)
    parts.push(g)
    return g
  }
  return { parts, component }
}
function filter() {
  const { parts, component } = assembly()
  const base = component([-0.28, 0, 0], [-2.95, 0, 0])
  shell(base, black, [
    [-1.4, 0.53],
    [-1.35, 0.85],
    [-1.25, 1.1],
    [-1.15, 1.16],
    [1.22, 1.16],
    [1.3, 1.2],
    [1.39, 1.2],
    [1.39, 1.085],
    [1.35, 1.06],
    [-1.1, 1.06],
    [-1.31, 0.53],
    [-1.4, 0.53],
  ])
  for (const x of [-1.17, -1.06, -0.84, 0.77, 0.94, 1.18, 1.34])
    tube(base, graphite, x > 1.3 ? 1.235 : 1.196, 0.06, x, 0, 0, 'x', 0.08)
  for (let j = 0; j < 20; j++) {
    const a = (j * TAU) / 20
    box(base, graphite, 1.59, 0.065, 0.044, -0.035, 1.154 * cos(a), 1.154 * sin(a), 0.014).rotation.x =
      a
  }
  for (const x of [-0.97, 0.865]) {
    tube(base, alloy, 1.183, 0.116, x)
    for (const a of [-0.061, 0.061]) ring(base, steel, 1.182, 0.013, x + a)
    box(base, alloy, 0.2, 0.29, 0.12, x, 0, 1.19)
    rod(base, steel, 0.07, 0.07, x, 0.015, 1.27, 'z', 6)
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.24
    box(base, graphite, 0.27, 0.15, 0.25, 1.075, 1.213 * cos(a), 1.213 * sin(a)).rotation.x = a
  }
  const f = component([0.06, 0, 0], [0.69, 0, 0])
  // Annular pleats with individually shaded folds and a dark perforated inner liner.
  const verts: number[] = [],
    idx: number[] = []
  for (let j = 0; j <= 160; j++) {
    const a = (j * TAU) / 160,
      r = j % 2 ? 0.797 : 0.937
    verts.push(-1.107, cos(a) * r, sin(a) * r, 1.107, cos(a) * r, sin(a) * r)
    const k = j * 2
    if (j < 160) idx.push(k, k + 1, k + 3, k, k + 3, k + 2)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setIndex(idx)
  const paper = geo.toNonIndexed()
  paper.computeVertexNormals()
  geo.dispose()
  const colors = new Float32Array(paper.attributes.position.count * 3)
  const pos = paper.attributes.position
  for (let j = 0; j < pos.count; j++) {
    const outer = Math.hypot(pos.getY(j), pos.getZ(j)) > 0.9
    colors.set(outer ? [1, 0.44, 0.038] : [0.19, 0.049, 0.004], j * 3)
  }
  paper.setAttribute('color', new T.BufferAttribute(colors, 3))
  const folds = finish(0xffffff, 0.07, 0.63)
  folds.vertexColors = true
  mesh(f, paper, folds)
  tube(f, dark, 0.624, 2.21)
  for (let j = 0; j < 28; j++) {
    const a = (j * TAU) / 28
    rod(f, alloy, 0.013, 2.18, 0, 0.581 * cos(a), 0.581 * sin(a), 'x', 6)
  }
  for (let j = -4; j <= 4; j++) ring(f, alloy, 0.579, 0.012, j * 0.223)
  for (const x of [-1, 1]) {
    tube(f, rubber, 1.0, 0.17, x * 1.142, 0, 0, 'x', 0.45)
    ring(f, graphite, 0.92, 0.026, x * 1.225)
    tube(f, black, 0.675, 0.19, x * 1.2, 0, 0, 'x', 0.127)
    ring(f, dark, 0.562, 0.031, x * 1.29)
    ring(f, orange, 0.959, 0.019, x * 1.064)
  }
  for (const x of [-0.71, 0.71]) tube(f, finish(0xfbb048, 0.15), 0.945, 0.042, x, 0, 0, 'x', 0.02)
  const cover = component([1.54, 0, 0], [3.26, 0, 0])
  shell(cover, graphite, [
    [-0.36, 1.1],
    [-0.35, 1.245],
    [-0.25, 1.245],
    [-0.22, 1.16],
    [0.09, 1.125],
    [0.17, 0.98],
    [0.21, 0.69],
    [0.23, 0],
    [0.1, 0],
    [0.03, 0.82],
    [-0.08, 1.07],
    [-0.36, 1.1],
  ])
  for (let j = 0; j < 14; j++) {
    const a = (j * TAU) / 14
    const b = box(cover, black, 0.13, 0.8, 0.059, 0.19, 0.678 * cos(a), 0.678 * sin(a), 0.015)
    b.rotation.x = a
  }
  for (const [x, r] of [
    [0.15, 1.05],
    [0.21, 0.98],
    [0.22, 0.75],
    [0.23, 0.42],
    [0.25, 0.25],
  ])
    ring(cover, black, r, 0.034, x)
  rod(cover, dark, 0.25, 0.115, 0.249, 0, 0)
  rod(cover, graphite, 0.134, 0.09, 0.326, 0, 0, 'x', 6)
  tube(cover, black, 1.16, 0.06, 0.047)
  const seal = component([1.14, 0, 0], [2.12, 0, 0])
  ring(seal, rubber, 1.142, 0.054, 0)
  const locks = component([1.19, 0, 0], [3.26, 0, 0])
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.24
    for (const [x, r, w, h, d, m] of [
      [-0.096, 1.254, 0.4, 0.055, 0.16, steel],
      [0.095, 1.2, 0.065, 0.16, 0.17, alloy],
      [-0.32, 1.25, 0.16, 0.12, 0.24, alloy],
    ] as const)
      box(locks, m, w, h, d, x, r * cos(a), r * sin(a)).rotation.x = a
  }
  const inlet = component([-0.62, 1.34, 0], [-2.95, 0.33, 0])
  tube(inlet, black, 0.429, 0.73, 0, 0, 0, 'y', 0.07)
  for (const y of [-0.31, -0.23, 0.19, 0.32]) ring(inlet, graphite, 0.437, 0.036, 0, y, 0, 'y')
  const out = component([-1.96, 0, 0], [-3.41, 0, 0])
  tube(out, black, 0.55, 0.72, 0, 0, 0, 'x', 0.072)
  for (const x of [-0.3, -0.17, 0.26]) ring(out, graphite, 0.551, 0.04, x)
  const indicator = component([-0.02, 0.35, 1.197], [-2.95, 0.09, 0.44])
  rod(indicator, gold, 0.104, 0.21, 0, 0, -0.045, 'z', 6)
  rod(indicator, graphite, 0.164, 0.26, 0, 0, 0.17, 'z')
  rod(indicator, orange, 0.135, 0.086, 0, 0, 0.319, 'z')
  ring(indicator, dark, 0.144, 0.024, 0, 0, 0.36, 'z')
  return parts
}
function exchanger(p: Body, w: number, h: number) {
  box(p, graphite, w, h, 0.32, 0, 0, 0)
  for (let j = 0; j <= 38; j++) box(p, alloy, w, 0.024, 0.37, 0, (j / 38 - 0.5) * h, 0, 0.0)
  for (let j = 0; j <= 50; j++) box(p, steel, 0.008, h, 0.39, (j / 50 - 0.5) * w, 0, 0, 0)
  for (const i of [-1, 1]) {
    box(p, black, 0.36, h + 0.21, 0.6, i * (w / 2 + 0.15), 0, 0, 0.09)
    for (let j = -4; j < 5; j++) box(p, graphite, 0.38, 0.05, 0.64, i * (w / 2 + 0.15), (j * h) / 10, 0)
    box(p, alloy, w, 0.084, 0.51, 0, (i * h) / 2, 0)
  }
}
function intake() {
  const { parts, component: c } = assembly()
  const turbo = c([-3.11, 0.22, 0], [-1.45, 0.47, 0])
  ring(turbo, alloy, 0.63, 0.335, 0, 0, 0, 'z')
  tube(turbo, steel, 0.46, 0.56, 0, 0, 0.27, 'z', 0.14)
  rod(turbo, black, 0.37, 0.11, 0, 0, 0.15, 'z')
  for (let j = 0; j < 10; j++) {
    const a = (j * TAU) / 10
    box(turbo, alloy, 0.31, 0.043, 0.19, 0.17 * cos(a), 0.17 * sin(a), 0.293).rotation.z = a + 0.48
  }
  rod(turbo, steel, 0.102, 0.36, 0, 0, 0.29, 'z')
  tube(turbo, alloy, 0.29, 0.77, 0.51, 0.635)
  const hot = c([-1.99, 0.86, 0], [-0.87, 0.49, 0])
  hose(
    hot,
    rubber,
    0.267,
    [-0.28, 0, 0],
    [0.08, 0, 0],
    [0.26, -0.12, 0],
    [0.31, -0.62, 0],
    [0.48, -0.77, 0],
    [0.64, -0.77, 0],
  )
  const join = c([-1.39, 0.09, 0], [-0.74, -0.31, 0])
  tube(join, teal, 0.318, 0.57)
  const clamp = c([-1.5, 0.09, 0], [-0.65, -1.18, 0.25])
  tube(clamp, steel, 0.352, 0.13)
  box(clamp, alloy, 0.16, 0.12, 0.18, 0, 0.34, 0)
  exchanger(c([0.49, 0, 0], [0.13, 0, 0]), 2.54, 2.31)
  const cool = c([2.07, -0.36, 0], [0.95, -0.23, 0])
  hose(
    cool,
    rubber,
    0.26,
    [-0.06, 0, 0],
    [0.36, 0, 0],
    [0.72, 0.28, 0],
    [0.75, 1, 0],
    [0.98, 1.29, 0],
    [1.57, 1.29, 0],
  )
  tube(cool, graphite, 0.292, 0.36, 1.58, 1.29)
  const gasket = c([2.18, -0.36, 0], [0.42, -0.22, 0])
  ring(gasket, rubber, 0.276, 0.046, 0)
  sensor(c([3.21, 1.26, 0], [1.21, 0.47, 0]))
  return parts
}
function sensor(p: Body) {
  rod(p, gold, 0.109, 0.42, 0, -0.15, 0, 'y')
  for (let i = 0; i < 6; i++) ring(p, steel, 0.11, 0.012, 0, -i * 0.032, 0, 'y')
  rod(p, gold, 0.179, 0.172, 0, 0.071, 0, 'y', 6)
  box(p, graphite, 0.29, 0.34, 0.25, 0, 0.29, 0)
  box(p, teal, 0.32, 0.073, 0.28, 0, 0.39, 0)
}
function battery() {
  const { parts, component: c } = assembly()
  const b = c([0, 0, 0])
  box(b, graphite, 3.8, 1.83, 1.98, 0, 0, 0, 0.085)
  box(b, black, 3.94, 0.25, 2.05, 0, 0.94, 0, 0.047)
  for (let i = -5; i <= 5; i++) box(b, black, 0.07, 1.7, 2.013, i * 0.326, 0, 0)
  for (let i = -2.5; i < 3; i++) {
    rod(b, black, 0.14, 0.07, i * 0.57, 1.085, -0.18, 'y')
    box(b, alloy, 0.22, 0.022, 0.035, i * 0.57, 1.122, -0.18)
  }
  box(b, teal, 2.94, 0.84, 0.042, 0, 0.012, 1.035)
  for (let j = 0; j < 3; j++)
    box(b, white, 0.16, 0.51, 0.024, -0.36 + 0.36 * j, 0, 1.057).rotation.z = -0.42
  const tray = c([0, -1, 0], [0, -0.74, 0])
  box(tray, alloy, 4.23, 0.19, 2.28, 0, 0, 0)
  for (let i of [-1, 1]) box(tray, steel, 0.113, 0.24, 2.252, 2.05 * i, 0.13, 0)
  const brace = c([0, 1.145, -0.31], [0, 1.13, 0])
  box(brace, alloy, 4.19, 0.13, 0.28, 0, 0, 0)
  for (let i of [1, -1]) {
    rod(brace, steel, 0.043, 2.37, 2 * i, -1.06, 0, 'y')
    rod(brace, alloy, 0.101, 0.1, 2 * i, 0.115, 0, 'y', 6)
    const pin = c([-1.45 * i, 1.21, 0.64], [-i * 0.32, 0.56, 0.27])
    rod(pin, steel, 0.147, 0.31, 0, 0, 0, 'y')
    box(pin, i === 1 ? red : rubber, 0.47, 0.23, 0.47, 0, 0.115, 0, 0.05)
    box(pin, white, 0.24, 0.02, 0.048, 0, 0.231, 0)
    if (i === 1) box(pin, white, 0.048, 0.02, 0.24, 0, 0.231, 0)
  }
  for (const i of [-1, 1]) {
    const lead = c([1.57 * i, 1.34, 0.66], [1.12 * i, 0.57, 0.23])
    hose(
      lead,
      i === -1 ? red : rubber,
      0.083,
      [0, 0, 0],
      [0.65 * i, 0, 0],
      [0.93 * i, -0.37, 0],
      [1.03 * i, -1.26, 0],
      [1.23 * i, -1.45, 0],
    )
    ring(lead, steel, 0.139, 0.043, 1.33 * i, -1.45, 0, 'z')
  }
  const fuse = c([-3.09, -0.37, 0.43], [-1.21, 0, 0])
  box(fuse, black, 0.96, 0.96, 0.87, 0, 0, 0, 0.065)
  for (let j = -1; j < 2; j++)
    box(fuse, [red, teal, orange][j + 1], 0.17, 0.26, 0.25, 0.26 * j, 0.08, 0.431)
  return parts
}
function drive() {
  const { parts, component: c } = assembly()
  const motor = c([-1.86, -0.38, 0], [-0.85, 0, 0])
  rod(motor, graphite, 0.71, 2.03, 0, 0, 0)
  rod(motor, steel, 0.145, 3.3, 0.51, 0, 0)
  for (const i of [-1, 1]) rod(motor, alloy, 0.737, 0.2, i * 0.991, 0, 0)
  rod(motor, steel, 0.289, 0.37, 1.83, 0, 0, 'x', 13)
  tube(motor, alloy, 0.38, 0.64, 1.392)
  for (let j = 0; j < 12; j++) {
    const a = (TAU * j) / 12
    box(motor, alloy, 0.31, 0.091, 0.077, 1.831, 0.3 * sin(a), 0.3 * cos(a)).rotation.x = -a
  }
  const relay = c([-1.69, 0.67, 0], [-0.59, 0.8, 0])
  rod(relay, alloy, 0.355, 1.28, 0, 0, 0)
  rod(relay, black, 0.366, 0.26, -0.67, 0, 0)
  for (const y of [-0.16, 0.16]) rod(relay, gold, 0.062, 0.27, -0.859, y, 0)
  const bracket = c([-0.803, -0.38, 0], [-0.33, -0.01, 0])
  tube(bracket, alloy, 0.86, 0.21, 0, 0, 0, 'x', 0.34)
  for (const y of [-0.955, 0.955]) {
    box(bracket, alloy, 0.19, 0.5, 0.5, 0, y, 0, 0.086)
    rod(bracket, steel, 0.13, 0.38, 0, y, 0, 'x', 6)
  }
  const alt = c([1.82, 0.094, 0], [0.74, 0, 0])
  rod(alt, gold, 0.79, 0.885, 0, 0, 0, 'z')
  for (let j = 0; j < 20; j++) {
    const a = (j * TAU) / 20
    box(alt, alloy, 0.138, 1.03, 0.99, 0.42 * cos(a), 0.42 * sin(a), 0).rotation.z = a + PI / 2
  }
  for (const i of [-1, 1]) {
    tube(alt, steel, 0.959, 0.14, 0, 0, 0.43 * i, 'z', 0.124)
    rod(alt, alloy, 0.42, 0.061, 0, 0, 0.52 * i, 'z')
  }
  const pulley = c([1.82, 0.094, 0.73], [0.74, 0, 1.05])
  rod(pulley, graphite, 0.425, 0.41, 0, 0, 0, 'z')
  for (let k = -2; k <= 2; k++) ring(pulley, steel, 0.416, 0.031, 0, 0, k * 0.089, 'z')
  rod(pulley, steel, 0.178, 0.1, 0, 0, 0.237, 'z', 6)
  const belt = c([2.52, 0.094, 0.73], [0.97, 0, 1.89])
  for (let j = -3; j <= 3; j++) ring(belt, rubber, 0.552, 0.04, 0, 0, j * 0.06, 'z').scale.x = 2.12
  const idle = c([3.29, 0.094, 0.73], [1.25, 0, 0.99])
  rod(idle, rubber, 0.36, 0.41, 0, 0, 0, 'z')
  rod(idle, alloy, 0.179, 0.48, 0, 0, 0, 'z')
  box(c([1.85, 0.34, -0.6], [0.81, 0.94, -0.6]), black, 0.42, 0.32, 0.43, 0, 0, 0)
  return parts
}
function radiator() {
  const { parts, component: c } = assembly()
  exchanger(c([0, 0, 0], [-0.15, 0, -0.34]), 3.97, 2.72)
  for (const i of [1, -1]) {
    const duct = c([-2.29 * i, 1.05 * i, 0], [-1.03 * i, 0.11 * i, 0])
    hose(
      duct,
      rubber,
      0.202,
      [0, 0, 0],
      [-0.46 * i, 0, 0],
      [-0.72 * i, -0.21 * i, 0.25],
      [-0.73 * i, -0.69 * i, 0.47],
      [-1.32 * i, -0.79 * i, 0.48],
    )
    tube(duct, steel, 0.22, 0.125, -0.16 * i)
  }
  const bottle = c([3.031, 0.798, 0], [0.73, 0.45, 0])
  box(bottle, white, 1.27, 1.22, 0.98, 0, 0, 0, 0.23)
  box(bottle, alloy, 1.3, 0.08, 1.03, 0, 0, 0)
  rod(bottle, white, 0.215, 0.23, 0, 0.625, 0, 'y')
  rod(c([3.031, 1.528, 0], [0.73, 0.87, 0]), orange, 0.268, 0.183, 0, 0, 0, 'y', 14)
  sensor(c([3.69, 0.66, 0], [0.97, 0.26, 0]))
  const guard = c([0, 0, 0.495], [-0.04, 0, 0.76])
  tube(guard, graphite, 1.425, 0.42, 0, 0, 0, 'z', 0.103)
  const fan = c([0, 0, 0.556], [0.16, 0, 2.3])
  rod(fan, alloy, 0.33, 0.31, 0, 0, 0, 'z')
  for (let j = 0; j < 9; j++) {
    const a = (j * TAU) / 9
    box(fan, black, 1.092, 0.423, 0.1, 0.721 * cos(a), 0.721 * sin(a), 0, 0.05).quaternion.setFromEuler(
      new T.Euler(0.42, 0, a + 0.32, 'ZXY'),
    )
  }
  return parts
}
function pump() {
  const { parts, component: c } = assembly()
  const rotor = c([-1.45, 0, 0], [-1.22, 0, 0])
  rod(rotor, alloy, 1.283, 0.29, 0, 0, 0, 'z')
  rod(rotor, graphite, 0.85, 0.67, 0, 0, -0.346, 'z')
  for (let j = 0; j < 9; j++) {
    const a = (j * TAU) / 9
    box(rotor, steel, 0.91, 0.099, 0.378, 0.595 * cos(a), 0.595 * sin(a), 0.288, 0.035).rotation.z =
      a + 0.52
    rod(rotor, dark, 0.071, 0.32, 1.17 * cos(a), 1.17 * sin(a), 0, 'z', 6)
  }
  rod(rotor, alloy, 0.232, 0.561, 0, 0, 0.25, 'z')
  const g = c([-1.45, 0, 0.195], [-1.24, 0, 1.2])
  ring(g, teal, 1.172, 0.057, 0, 0, 0, 'z')
  const casing = c([0.53, 0.129, 0], [0.63, 0, 0])
  tube(casing, alloy, 0.888, 0.34, 0, 0, 0, 'z', 0.25)
  tube(casing, alloy, 0.65, 0.711, 0, 0, -0.329, 'z', 0.094)
  tube(casing, alloy, 0.37, 1.018, 0.92, 0, -0.29)
  const valve = c([0.53, 0.129, 0.027], [0.68, 0, 1.79])
  rod(valve, steel, 0.603, 0.081, 0, 0, 0, 'z')
  rod(valve, gold, 0.183, 0.73, 0, 0, 0.133, 'z')
  for (let j = 0; j < 6; j++) ring(valve, steel, 0.324, 0.039, 0, 0, 0.094 + j * 0.089, 'z')
  ring(c([0.53, 0.129, 0.08], [0.64, 0, 1.01]), rubber, 0.639, 0.049, 0, 0, 0, 'z')
  sensor(c([1.47, 0.685, -0.25], [0.8, 0.47, 0]))
  box(c([1.47, 1.29, -0.25], [0.8, 0.959, 0]), black, 0.43, 0.48, 0.41, 0, 0, 0)
  const duct = c([1.88, 0.129, -0.29], [1.47, 0, 0])
  hose(
    duct,
    black,
    0.351,
    [0, 0, 0],
    [0.61, 0, 0],
    [0.95, -0.31, 0],
    [0.991, -0.883, 0],
    [1.37, -1.56, 0],
  )
  tube(duct, steel, 0.382, 0.15, 0.23)
  return parts
}
// Batch repeated ribs and fasteners per component to limit draw calls on mobile GPUs.
export function assemble(id: number) {
  const slot = originalSlot(id)
  const raw = [filter, intake, battery, drive, radiator, pump][slot]()
  const parts = catalog[id].items.map((item) => {
    const part = raw[legacy[slot].parts.indexOf(item.id)]
    part.userData.id = item.id
    return part
  })
  for (const part of parts) {
    const byMaterial = new Map<T.Material, T.BufferGeometry[]>()
    for (const child of part.children) {
      const src = child as T.Mesh<T.BufferGeometry, T.Material>
      src.updateMatrix()
      const raw = src.geometry.index ? src.geometry.toNonIndexed() : src.geometry
      raw.applyMatrix4(src.matrix)
      if (!byMaterial.has(src.material)) byMaterial.set(src.material, [])
      byMaterial.get(src.material)!.push(raw)
      if (raw !== src.geometry) src.geometry.dispose()
    }
    part.clear()
    byMaterial.forEach((geos, m) => {
      for (const g of geos) g.deleteAttribute('uv')
      const combined = mergeGeometries(geos)
      mesh(part, combined, m)
      for (const g of geos) g.dispose()
    })
  }
  return parts
}
