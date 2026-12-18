import type { Origin, Truck } from './vehicles.ts'

export type Grade = 'pending' | 'observed' | 'minor' | 'major' | 'critical' | 'na'
export const grades: Record<Grade, string> = {
  pending: 'Pendente',
  observed: 'Sem indício',
  minor: 'Leve',
  major: 'Grave',
  critical: 'Crítica',
  na: 'Não se aplica',
}
export const inspectionPoints = [
  {
    id: 'brakes',
    name: 'Freios e avisos de pressão',
    detail: 'Perda de frenagem, aviso pneumático ou escape de ar de origem incerta.',
    critical: true,
  },
  {
    id: 'steering',
    name: 'Direção e articulações',
    detail: 'Perda de controle, mudança súbita de esforço ou folga percebida.',
    critical: true,
  },
  {
    id: 'tires',
    name: 'Pneus, rodas e fixações',
    detail: 'Abaulamentos, danos visíveis ou indícios de fixação ausente.',
    critical: true,
  },
  {
    id: 'coolant',
    name: 'Arrefecimento e lubrificação',
    detail: 'Alertas de temperatura, pressão de óleo ou perda de fluido.',
    critical: true,
  },
  {
    id: 'air',
    name: 'Admissão e sobrealimentação',
    detail: 'Indicação de restrição ou perda de desempenho já percebida.',
  },
  { id: 'electrical', name: 'Partida e carga', detail: 'Histórico de partida lenta ou luz de carga.' },
  {
    id: 'lights',
    name: 'Iluminação e sinalização',
    detail: 'Lentes danificadas ou falhas anteriormente observadas.',
  },
  {
    id: 'coupling',
    name: 'Acoplamento e suspensão',
    detail: 'Deslocamento do implemento, danos ou inclinação anormal.',
    critical: true,
  },
]
export type Point = { id: string; name: string; detail: string; critical?: boolean }
export type Finding = Point & { grade: Grade; note: string }
export type Entry = {
  id: string
  vehicleId: string
  origin: Origin
  created: string
  photos: Blob[]
  km: number
}
export type Inspection = Entry & { items: Finding[] }
export type Line = { part: string; quantity: number; unit: number }
export type Order = Entry & {
  code: string
  service: string
  parts: Line[]
  labor: number
  inspectionId?: string
  closed?: string
  outcome?: string
}
export type Position = { x: number; y: number }
export type Cover = { photo: Blob; pins: Record<string, Position> }
export type Journal = {
  revision: number
  orders: Order[]
  inspections: Inspection[]
  templates: Record<string, Point[]>
  covers: Record<string, Cover>
}
export const empty = (): Journal => ({
  revision: 0,
  orders: [],
  inspections: [],
  templates: {},
  covers: {},
})
export const belongs = (vehicle: Truck, e: Entry) =>
  vehicle.id === e.vehicleId && vehicle.origin === e.origin
export function meter(j: Journal, t: Truck) {
  return [...j.orders, ...j.inspections].reduce(
    (max, e) => (belongs(t, e) ? Math.max(max, e.km) : max),
    t.km ?? 0,
  )
}
export const issue = (f: Finding) => ['minor', 'major', 'critical'].includes(f.grade)
export const severe = (i: Inspection) => i.items.some((f) => f.grade === 'critical')
export function classify(p: Point, g: Grade): Grade {
  return p.critical && ['minor', 'major'].includes(g) ? 'critical' : g
}
export function subtotal(o: Pick<Order, 'labor' | 'parts'>) {
  return o.labor + o.parts.reduce((sum, l) => sum + l.quantity * l.unit, 0)
}
export function cents(value: string) {
  const input = value.trim().replace(',', '.')
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(input))
    throw Error('Use valores monetários não negativos com até duas casas decimais.')
  const [whole, fraction = ''] = input.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}
export function validate(j: Journal, t: Truck, e: Inspection | Order) {
  if (!belongs(t, e)) throw Error('Registro incompatível com o veículo.')
  const previous = 'code' in e ? j.orders.find((o) => o.id === e.id) : undefined
  if (previous && (!belongs(t, previous) || previous.closed))
    throw Error('Ordem indisponível para edição.')
  const unchanged = previous?.km === e.km
  if (!Number.isSafeInteger(e.km) || e.km < 0 || (!unchanged && e.km < meter(j, t)) || e.km > 99999999)
    throw Error('Confira a quilometragem e o último registro.')
  if (e.photos.length > 5) throw Error('Máximo de cinco fotos por registro.')
  if ('items' in e) {
    if (
      !e.items.length ||
      e.items.some(
        (i) =>
          i.grade === 'pending' || !Object.hasOwn(grades, i.grade) || classify(i, i.grade) !== i.grade,
      )
    )
      throw Error('Classifique todos os itens antes de concluir.')
    if (e.items.every((i) => i.grade === 'na')) throw Error('Avalie ao menos um item.')
    if (e.items.some((i) => issue(i) && !i.note.trim()))
      throw Error('Descreva as irregularidades para a oficina.')
  } else {
    if (!e.code.trim() || !e.service.trim()) throw Error('Informe o número e o serviço da OS.')
    if (
      j.orders.some(
        (o) =>
          o.origin === e.origin &&
          o.code.trim().toLowerCase() === e.code.trim().toLowerCase() &&
          o.id !== e.id,
      )
    )
      throw Error('Esse número de OS já existe neste ambiente.')
    if (e.inspectionId && !j.inspections.some((i) => belongs(t, i) && i.id === e.inspectionId))
      throw Error('Inspeção não encontrada neste veículo.')
    if (e.inspectionId && j.orders.some((o) => o.inspectionId === e.inspectionId && o.id !== e.id))
      throw Error('Já existe uma OS vinculada à inspeção.')
    if (
      e.parts.some(
        (l) =>
          !l.part.trim() ||
          !Number.isSafeInteger(l.quantity) ||
          l.quantity < 1 ||
          l.unit < 0 ||
          !Number.isSafeInteger(l.unit),
      ) ||
      !Number.isSafeInteger(e.labor) ||
      e.labor < 0 ||
      !Number.isSafeInteger(subtotal(e))
    )
      throw Error('Confira as quantidades e os valores das peças.')
    if (e.closed && !e.outcome?.trim()) throw Error('Descreva o serviço executado para encerrar.')
  }
}
export function summarize(j: Journal, vehicles: Truck[], origin: Origin) {
  const fleet = vehicles.filter((t) => t.origin === origin)
  const visible = (e: Entry) => fleet.some((t) => belongs(t, e))
  const orders = j.orders.filter(visible)
  const inspections = j.inspections.filter(visible)
  const open = orders.filter((o) => !o.closed)
  const total = orders.filter((o) => o.closed).reduce((a, o) => a + subtotal(o), 0)
  const pending = inspections.filter(
    (i) => i.items.some(issue) && !orders.some((o) => o.inspectionId === i.id && o.closed),
  )
  return { fleet, orders, inspections, open, total, pending }
}
