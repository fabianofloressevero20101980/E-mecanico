import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { assess, symptoms, catalog, groups, routes, basic, img } from '../src/catalog.ts'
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
      assert.equal(p.userData.id, j)
      assert.ok(existsSync('public' + img(i, j)))
      const b = new Box3().setFromObject(p, true)
      assert.ok(!b.isEmpty() && Number.isFinite(b.min.x + b.max.y + b.max.z))
    })
  })
})
test('Toda resposta tem encaminhamento e referências válidas', () => {
  assert.equal(groups.length, 3)
  assert.equal(symptoms.length, 12)
  for (const [name, r] of Object.entries(routes)) {
    assert.equal(r[1].length, r[2].length)
    for (let n = 0; n <= r[1].length; n++) {
      const result = assess(name, n)
      assert.ok(result.text.length > 20)
      if (result.risk) assert.equal(result.scene, -1)
      if (result.scene >= 0) assert.ok(catalog[result.scene].items[result.part])
    }
  }
})
test('Risco ou alerta desconhecido interrompe a triagem sem indicar peças', () => {
  for (const [s, n] of [
    ['Temperatura alta', 0],
    ['Vazamento de líquido', 0],
    ['Ruído de ar', 1],
    ['Ruído de ar', 3],
    ['Alerta de nível do líquido', 1],
    ['Temperatura oscilante', 2],
    ['Alerta desconhecido', -1],
  ] as const) {
    assert.equal(assess(s, n).risk, true)
    assert.equal(assess(s, n).part, -1)
  }
})
test('Respostas distintas alteram a hipótese sem decretar a troca da peça', () => {
  assert.equal(assess('Perda de força', 0).scene, 0)
  assert.equal(assess('Perda de força', 1).scene, 1)
  assert.equal(assess('Perda de força', 3).scene, -1)
  assert.equal(assess('Motor não gira', 1).scene, 2)
  assert.equal(assess('Motor não gira', 2).scene, -1)
  assert.equal(basic('Pressão de admissão'), 'pressao de admissao')
})

test('Cada caso simulado oferece hipóteses para as respostas conhecidas e respeita os alertas', () => {
  assert.deepEqual(
    scenarios.map((s) => s.symptom),
    ['Perda de força', 'Partida lenta', 'Temperatura alta'],
  )
  for (const { symptom, possible } of scenarios) {
    const [, choices, , scene, , critical] = routes[symptom]
    assert.ok(catalog[scene])
    assert.equal(possible.length, choices.length)
    for (const [i, text] of possible.entries()) {
      assert.ok(text.includes('oficina'))
      assert.equal(assess(symptom, i).risk, false)
    }
    const result = assess(symptom, -1)
    assert.equal(result.risk, !!critical)
    assert.equal(result.scene, -1)
    if (critical) assert.equal(possible.length, 0)
  }
})
