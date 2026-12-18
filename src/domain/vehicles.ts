export type Origin = 'demo' | 'fleet'
export type Truck = {
  id: string
  model: string
  year: string
  axle: string
  motor: string
  tag: string
  origin: Origin
  make: string
  modelId: string
  km?: number
}
export const models = [
  { id: 'iveco.s-way', make: 'Iveco', model: 'Iveco S-Way' },
  { id: 'volvo.fh-540', make: 'Volvo', model: 'Volvo FH 540' },
  { id: 'scania.r-450', make: 'Scania', model: 'Scania R 450' },
]
export function identify(label: string) {
  const model = models.find((m) => m.model.toLowerCase() === label.trim().toLowerCase())
  return { make: model?.make ?? label.trim().split(' ')[0], modelId: model?.id ?? 'custom' }
}
export const examples: Truck[] = models.map((m) => ({
  id: (
    { 'iveco.s-way': 'demo-iveco', 'volvo.fh-540': 'demo-a', 'scania.r-450': 'demo-b' } as Record<
      string,
      string
    >
  )[m.id],
  make: m.make,
  model: m.model,
  modelId: m.id,
  origin: 'demo',
  year: '',
  motor: '',
  axle: '',
  tag: 'Demonstração',
}))
