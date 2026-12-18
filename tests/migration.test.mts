import test from 'node:test'
import assert from 'node:assert/strict'
import { migrate } from '../src/domain/migration.ts'
import { locate, catalog } from '../src/catalog.ts'
test('Migração isolada, sem reescrever v1, mantém relatos e ignora referências ausentes', () => {
  const db = new Map<string, string>()
  const store = {
    getItem: (k: string) => db.get(k) ?? null,
    setItem: (k: string, v: string) => {
      db.set(k, v)
    },
  }
  const truck = { id: 'mine', model: 'Marca Exemplo' }
  const before = JSON.stringify(
    [1, 99].map((part) => ({
      id: 'c' + part,
      scene: 0,
      part,
      truck,
      symptom: 'Perda de força',
      answer: 'Nas subidas ou com carga',
      note: 'A',
      outcome: 'B',
    })),
  )
  db.set('eixo3d.1.cases', before)
  db.set('eixo3d.1.trucks', JSON.stringify([truck]))
  migrate(store, false)
  const after = JSON.parse(db.get('eixo3d.2.cases')!)
  assert.equal(after[0].partId, 'filter.element')
  assert.equal(after[0].choiceId, 'load')
  assert.equal(after[0].outcome, 'B')
  assert.equal(after[0].truck.origin, 'fleet')
  assert.equal(after[1].partId, null)
  assert.equal(db.get('eixo3d.1.cases'), before)
  db.set('eixo3d.2.cases', '[]')
  migrate(store, false)
  assert.equal(db.get('eixo3d.2.cases'), '[]')
  migrate(store, true)
  assert.equal(db.get('eixo3d.teste.2.cases'), '[]')
  const original = catalog.slice()
  try {
    catalog.reverse()
    assert.equal(catalog[locate(after[0].partId).scene].id, 'filter')
  } finally {
    catalog.splice(0, catalog.length, ...original)
  }
})
