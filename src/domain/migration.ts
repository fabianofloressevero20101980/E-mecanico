import { legacy } from './legacy.ts'
import { routeFor } from './routes.ts'
import { identify, examples, type Truck } from './vehicles.ts'
import type { Case } from '../store.ts'
type OldTruck = Pick<Truck, 'id' | 'model' | 'motor' | 'year' | 'tag' | 'axle'>
type OldCase = Omit<Case, 'truck' | 'partId' | 'symptomId' | 'choiceId'> & {
  truck: OldTruck
  scene: number
  part: number
}
export function migrateTruck(old: OldTruck, trial: boolean): Truck {
  if (!old.id || typeof old.model !== 'string') throw Error('Cadastro inválido')
  return {
    ...old,
    ...identify(old.model),
    origin: trial || old.id.startsWith('demo-') ? 'demo' : 'fleet',
  }
}
export function migrateCase(old: OldCase, trial: boolean): Case {
  const { scene, part, truck, ...rest } = old
  const route = routeFor(old.symptom)
  return {
    ...rest,
    truck: migrateTruck(truck, trial),
    symptomId: route?.id ?? 'unknown',
    choiceId: route?.choices.find((c) => c.label === old.answer)?.id ?? 'unknown',
    guided: !!old.simulated,
    simulated: !!old.simulated || trial || truck.id.startsWith('demo-'),
    partId: old.risk ? null : (legacy[scene]?.parts?.[part] ?? null),
  }
}
export function migrate(storage: Pick<Storage, 'getItem' | 'setItem'>, trial: boolean) {
  const base = trial ? 'eixo3d.teste.' : 'eixo3d.'
  const target = base + '2.'
  if (storage.getItem(target + 'migrated')) return
  const load = (k: string) => JSON.parse(storage.getItem(base + '1.' + k) ?? 'null')
  const source = load('trucks') ?? []
  if (!Array.isArray(source)) throw Error('Garagem inválida')
  const trucks: Truck[] = source.map((t: OldTruck) => migrateTruck(t, trial))
  if (new Set(trucks.map((t) => t.id)).size !== trucks.length)
    throw Error('Identificação de veículo duplicada')
  const cases = (load('cases') ?? []).map((c: OldCase) => migrateCase(c, trial))
  if (!trucks.length) trucks.push(...examples)
  else if (!trucks.some((t) => t.id === 'demo-iveco'))
    trucks.push(examples.find((t) => t.id === 'demo-iveco')!)
  const active = load('active')
  const values = { trucks, cases, active: trucks.find((t) => t.id === active)?.id ?? trucks[0].id }
  for (const [key, value] of Object.entries(values))
    if (storage.getItem(target + key) === null) storage.setItem(target + key, JSON.stringify(value))
  storage.setItem(target + 'migrated', 'true')
}
