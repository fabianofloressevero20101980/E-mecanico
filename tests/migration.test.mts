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

test('Migração interrompida retoma sem sobrescrever dados e mantém o perfil de teste separado', () => {
  const truck = { id: 'custom', model: 'Exemplo' }
  const db = new Map([
    ['eixo3d.teste.1.trucks', JSON.stringify([truck])],
    ['eixo3d.teste.1.active', JSON.stringify(truck.id)],
    [
      'eixo3d.teste.1.cases',
      JSON.stringify([
        {
          id: 'sim',
          truck,
          simulated: true,
          risk: true,
          scene: 0,
          part: 0,
          symptom: 'Temperatura alta',
        },
      ]),
    ],
  ])
  const storage = {
    getItem: (key: string) => db.get(key) ?? null,
    setItem: (key: string, value: string) => {
      db.set(key, value)
    },
  }
  assert.throws(() =>
    migrate(
      {
        ...storage,
        setItem: (key: string, value: string) => {
          if (key.endsWith('.cases')) throw Error('Espaço esgotado')
          db.set(key, value)
        },
      },
      true,
    ),
  )
  assert.equal(db.get('eixo3d.teste.2.migrated'), undefined)
  const saved = db.get('eixo3d.teste.2.trucks')!
  db.set('eixo3d.teste.2.trucks', saved.replace('Exemplo', 'Mantido'))
  migrate(storage, true)
  const [v] = JSON.parse(db.get('eixo3d.teste.2.trucks')!)
  assert.equal(v.origin, 'demo')
  assert.equal(v.model, 'Mantido')
  const [c] = JSON.parse(db.get('eixo3d.teste.2.cases')!)
  assert.equal(c.partId, null)
  assert.equal(c.guided, true)
  assert.equal(c.simulated, true)
  assert.equal(c.symptomId, 'heat')
  assert.equal(db.get('eixo3d.2.cases'), undefined)
})
