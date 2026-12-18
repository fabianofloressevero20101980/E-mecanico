import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import {
  assess,
  symptoms,
  catalog,
  groups,
  routes,
  basic,
  img,
  locate,
  routeFor,
} from '../src/catalog.ts'
import { assemble } from '../src/mechanics.ts'
import { scenarios } from '../src/scenarios.ts'
import { Box3 } from 'three'
test('Cada peça tem geometria finita, identidade própria e imagem local', () => {
  assert.equal(catalog.length, 6)
  catalog.forEach((s, i) => {
    const parts = assemble(i)
    assert.equal(s.items.length, 8)
    assert.equal(s.items.length, parts.length)
    for (const name of ['open', 'closed', 'set']) assert.ok(existsSync('public' + img(i, name)))
    parts.forEach((p, j) => {
      assert.equal(p.userData.id, s.items[j].id)
      assert.ok(existsSync('public' + img(i, j)))
      const b = new Box3().setFromObject(p, true)
      assert.ok(!b.isEmpty() && Number.isFinite(b.min.x + b.max.y + b.max.z))
    })
  })
})
test('Toda resposta tem encaminhamento e referências válidas', () => {
  assert.equal(groups.length, 3)
  assert.equal(symptoms.length, 12)
  for (const r of routes) {
    for (const c of [...r.choices, { id: 'unknown' }]) {
      const result = assess(r.id, c.id)
      assert.ok(result.text.length > 20)
      if (result.risk) assert.equal(result.partId, null)
      if (result.partId) assert.notEqual(locate(result.partId).part, -1)
    }
  }
  assert.equal(new Set(catalog.flatMap((s) => s.items.map((p) => p.id))).size, 48)
})
test('Alertas interrompem a triagem mesmo em caso de dúvida', () => {
  for (const [s, n] of [
    ['heat', 'unknown'],
    ['leak', 'any'],
    ['air-noise', 'pneumatic'],
    ['air-noise', 'unknown'],
    ['level', 'hot'],
    ['unstable', 'unknown'],
    ['unknown', 'unknown'],
  ]) {
    assert.equal(assess(s, n).risk, true)
    assert.equal(assess(s, n).partId, null)
  }
})
test('Respostas distintas alteram a hipótese sem decretar troca', () => {
  assert.equal(assess('power', 'load').partId, 'filter.element')
  assert.equal(assess('power', 'level').partId, 'intake.map')
  assert.equal(assess('power', 'unknown').partId, null)
  assert.equal(assess('no-crank', 'unlit').partId, 'battery.distribution')
  assert.equal(assess('no-crank', 'cranking').partId, null)
  assert.equal(basic('Pressão de admissão'), 'pressao de admissao')
  for (const s of scenarios) {
    const route = routeFor(s.id)!
    assert.equal(route.name, s.symptom)
    assert.deepEqual(Object.keys(s.possible).sort(), route.choices.map((c) => c.id).sort())
  }
})
