import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance,
  consequence,
  faults,
  measures,
  probe,
  start,
  tune,
  type Fault,
} from '../src/simulation/engine.ts'
import { locate } from '../src/catalog.ts'
test('Oito falhas têm peça válida, ensaio discriminante e limites finitos', () => {
  for (const id of Object.keys(faults) as Fault[]) {
    const before = start(id)
    assert.ok(locate(faults[id].part).scene >= 0)
    assert.ok(Math.abs(probe(before, faults[id].test).delta) > 0.05)
    let s = tune(before, { damage: 2, load: 1, wind: -1 })
    for (let n = 0; n < 40; n++) s = advance(s)
    assert.ok(Object.values(measures(s)).every((n) => n >= 0 && n <= 1))
    assert.equal(before.step, 0)
  }
})
test('Admissão separa queda real de sinal e a restrição cresce com demanda', () => {
  const s = start('restriction')
  assert.ok(measures(tune(s, { load: 1 })).flow > measures(tune(s, { load: 0 })).flow)
  assert.equal(measures(start('leak')).signal, 0)
  assert.ok(measures(start('sensor')).signal > 0)
})
test('Fluxo frontal mascara ventilação mas não recupera circulação. Alerta bloqueia avanços', () => {
  const fan = start('fan'),
    pump = start('pump')
  assert.ok(measures(tune(fan, { wind: 1 })).rejection > measures(fan).rejection)
  assert.equal(measures(tune(pump, { wind: 1 })).rejection, measures(pump).rejection)
  let s = tune(pump, { damage: 0.9, load: 1 })
  for (let i = 0; i < 20; i++) s = advance(s)
  assert.ok(s.stopped)
  assert.match(consequence(s), /assistência/)
  assert.equal(advance(s), s)
  assert.equal(tune(s, { damage: 0 }), s)
})
import { pair, review, puzzle, candidates } from '../src/simulation/exercise.ts'
import { probes } from '../src/simulation/engine.ts'
test('Cada desafio distingue uma única hipótese e compara a evidência com a referência', () => {
  for (const id of Object.keys(faults) as Fault[]) {
    const { system, test: decisive } = faults[id]
    const available = probes[system]
    const measured = available.filter((k) => Math.abs(pair(id, k).first.delta) > 0.01)
    assert.deepEqual(measured, [decisive])
    const other = available.find((k) => k !== decisive)!
    const alternative = candidates(system).find((f) => f !== id)!
    assert.equal(review(id, id, decisive, available).supported, true)
    assert.equal(review(id, alternative, other, available).correct, false)
    assert.equal(review(id, id, other, available).supported, false)
    assert.throws(() => review(id, id, decisive, [decisive, decisive]))
    assert.ok(candidates(system).includes(puzzle(system, 1)))
  }
})
test('Efeito da demanda e do ar frontal nos pares de ensaios', () => {
  const fan = pair('fan', 'air')
  assert.ok(fan.first.observed < fan.second.observed)
  const filter = pair('restriction', 'flow')
  assert.ok(filter.first.delta < filter.second.delta)
  const sensor = pair('sensor', 'signal')
  assert.ok(Math.abs(sensor.first.delta - sensor.second.delta) < 1e-8)
  assert.throws(() => pair('ground', 'air'))
})
