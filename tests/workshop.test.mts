import test from 'node:test'
import assert from 'node:assert/strict'
import {
  empty,
  validate,
  subtotal,
  summarize,
  cents,
  classify,
  inspectionPoints,
  type Order,
  type Inspection,
} from '../src/domain/workshop.ts'
import { examples } from '../src/domain/vehicles.ts'
test('Checklist e OS vinculados por veículo e ambiente, com soma em centavos', () => {
  const j = empty(),
    t = examples[0]
  const base = { vehicleId: t.id, origin: t.origin, created: 'data', km: 1, photos: [] }
  const i: Inspection = {
    ...base,
    id: 'a',
    items: [{ ...inspectionPoints[0], grade: 'minor', note: 'indício' }],
  }
  assert.throws(() => validate(j, t, i))
  i.items[0].grade = classify(i.items[0], 'minor')
  assert.equal(i.items[0].grade, 'critical')
  validate(j, t, i)
  j.inspections.push(i)
  const o: Order = {
    ...base,
    id: 'b',
    code: 'OS1',
    inspectionId: i.id,
    service: 'teste',
    labor: cents('0,20'),
    parts: [{ part: 'x', quantity: 3, unit: cents('0.10') }],
  }
  validate(j, t, o)
  assert.equal(subtotal(o), 50)
  assert.throws(() => validate(j, t, { ...o, km: 0 }))
  assert.throws(() => validate(j, examples[1], o))
  j.orders.push(o)
  assert.equal(summarize(j, examples, 'demo').pending.length, 1)
  assert.equal(summarize(j, examples, 'fleet').open.length, 0)
  assert.throws(() => validate(j, t, { ...o, id: 'outra', code: 'OS2' }))
  j.inspections.push({ ...i, km: 100, id: 'posterior', items: [{ ...i.items[0], grade: 'observed' }] })
  validate(j, t, { ...o, service: 'Descrição mais precisa' })
  assert.throws(() => validate(j, t, { ...o, km: 10 }))
  o.closed = 'data'
  o.outcome = 'registrado'
  assert.throws(() => validate(j, t, { ...o, service: 'Alteração tardia' }))
  assert.equal(summarize(j, examples, 'demo').total, 50)
  assert.equal(summarize(j, examples, 'demo').pending.length, 0)
  assert.throws(() => cents('-1'))
  assert.throws(() => cents('0.009'))
})
