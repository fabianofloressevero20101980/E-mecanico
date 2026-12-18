// Bancada didática adimensional. Não representa a curva de um motor comercial.
import { riskMessage } from '../domain/safety.ts'
export const faults = {
  restriction: {
    title: 'Filtro saturado',
    system: 'Admissão',
    part: 'filter.element',
    symptom: 'Perda de força sob carga',
    path: 'Captação → filtro → compressor → coletor',
    mechanism:
      'A restrição antes do compressor aumenta a diferença de pressão no filtro. A demanda de ar cresce com a carga e evidencia a perda.',
    effect: 'Menos ar disponível e menor reserva de torque.',
    compare: 'A perda ocorre antes do compressor. Uma fuga no mangote reduz a pressão depois dele.',
    test: 'flow',
  },
  leak: {
    title: 'Fuga no mangote',
    system: 'Admissão',
    part: 'intake.coupling',
    symptom: 'Perda de força sob carga',
    path: 'Compressor → mangote → intercooler → coletor',
    mechanism:
      'Parte do ar comprimido escapa pela união. O coletor recebe menos ar apesar da vazão no compressor.',
    effect: 'Queda de rendimento e maior solicitação do turbo.',
    compare: 'A retenção piora sem grande queda no filtro. Diferencie de erro de leitura do sensor.',
    test: 'seal',
  },
  sensor: {
    title: 'Desvio do sensor MAP',
    system: 'Admissão',
    part: 'intake.map',
    symptom: 'Pressão indicada incoerente',
    path: 'Coletor → sensor → sinal → módulo',
    mechanism:
      'O valor informado deixa de acompanhar a pressão de referência. Na bancada o desvio afeta a leitura, sem criar um vazamento.',
    effect: 'Risco de interpretar um erro de sinal como defeito no turbo.',
    compare: 'A leitura diverge mesmo quando o circuito virtual mantém a pressão.',
    test: 'signal',
  },
  battery: {
    title: 'Baixa reserva elétrica',
    system: 'Partida',
    part: 'battery.cell',
    symptom: 'Partida lenta',
    path: 'Bateria → alimentação → solenoide → motor de partida',
    mechanism:
      'A resistência interna limita a energia disponível sob solicitação. Cada ciclo virtual de partida consome parte da reserva.',
    effect: 'Redução do esforço disponível no arranque.',
    compare:
      'A tensão relativa cai na fonte. Uma resistência no cabo concentra a queda entre fonte e arranque.',
    test: 'source',
  },
  ground: {
    title: 'Resistência no retorno',
    system: 'Partida',
    part: 'battery.ground',
    symptom: 'Partida lenta',
    path: 'Motor de partida → cabo de massa → bateria',
    mechanism:
      'Uma conexão resistiva dissipa energia em calor. A perda no caminho de retorno cresce com a corrente solicitada.',
    effect: 'Aquecimento localizado e menor torque de partida.',
    compare: 'A fonte mantém reserva, mas a perda no retorno aumenta com a carga.',
    test: 'drop',
  },
  fan: {
    title: 'Ventilação insuficiente',
    system: 'Arrefecimento',
    part: 'radiator.fan',
    symptom: 'Acúmulo de calor',
    path: 'Motor → fluido → radiador → ar',
    mechanism:
      'Com pouco ar atravessando a colmeia, o radiador transfere menos calor. O fluxo frontal pode mascarar a redução de ventilação.',
    effect: 'O calor se acumula mesmo com circulação do fluido.',
    compare:
      'Aumente o fluxo frontal apenas no modelo. A rejeição de calor responde mais do que em uma falha de circulação.',
    test: 'air',
  },
  pump: {
    title: 'Baixa circulação',
    system: 'Arrefecimento',
    part: 'pump.rotor',
    symptom: 'Acúmulo de calor',
    path: 'Rotor → bloco → válvula → radiador → retorno',
    mechanism:
      'Menor circulação reduz o transporte de energia do bloco ao radiador. Um ventilador eficiente não compensa a falta de fluxo líquido.',
    effect: 'Concentração de calor na região do motor.',
    compare: 'O fluxo continua baixo mesmo com o caminho da válvula disponível.',
    test: 'circulation',
  },
  valve: {
    title: 'Válvula com abertura limitada',
    system: 'Arrefecimento',
    part: 'pump.thermostat',
    symptom: 'Acúmulo de calor',
    path: 'Bloco → válvula termostática → radiador',
    mechanism:
      'A passagem para o radiador fica limitada mesmo quando a demanda por resfriamento aumenta. A recirculação interna não equivale à troca de calor pelo radiador.',
    effect: 'O modelo acumula calor apesar do fluxo de ar.',
    compare: 'Observe a resposta da válvula separadamente do índice de circulação da bomba.',
    test: 'opening',
  },
} as const
export type Fault = keyof typeof faults
export type Params = { load: number; damage: number; wind: number }
export type State = {
  fault: Fault
  params: Params
  step: number
  heat: number
  reserve: number
  stopped: boolean
}
const bound = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0))
export function start(fault: Fault): State {
  return {
    fault,
    params: { load: 0.68, damage: 0.48, wind: 0.25 },
    step: 0,
    heat: 0.28,
    reserve: 1,
    stopped: false,
  }
}
export function tune(s: State, patch: Partial<Params>): State {
  if (s.stopped) return s
  const params = { ...s.params, ...patch }
  return {
    ...s,
    params: { load: bound(params.load), damage: bound(params.damage), wind: bound(params.wind) },
  }
}
export function measures(s: State) {
  const { load, damage, wind } = s.params
  const fault = (id: Fault) => (s.fault === id ? damage : 0)
  const demand = 0.25 + 0.75 * load
  const flow = bound((0.06 + 0.82 * fault('restriction')) * demand ** 2)
  const seal = bound(1 - fault('leak') * demand)
  const pressure = bound((1 - flow) * seal)
  const reading = bound(pressure - 0.65 * fault('sensor'))
  const source = bound(s.reserve - (0.04 + 0.76 * fault('battery')) * demand)
  const drop = bound((0.03 + 0.72 * fault('ground')) * demand)
  const air = bound(1 - 0.92 * fault('fan') * (1 - wind))
  const circulation = bound(1 - 0.91 * fault('pump'))
  const opening = bound(1 - 0.93 * fault('valve'))
  const rejection = air * circulation * opening
  return {
    flow,
    seal,
    signal: Math.abs(pressure - reading),
    source,
    drop,
    air,
    circulation,
    opening,
    pressure,
    reading,
    torque: bound(source - drop),
    rejection,
    heat: s.heat,
  }
}
export const tests = {
  flow: 'Diferencial no filtro',
  seal: 'Retenção nos dutos',
  signal: 'Desvio do sinal',
  source: 'Reserva sob carga',
  drop: 'Perda no retorno',
  air: 'Fluxo na colmeia',
  circulation: 'Vazão da bomba',
  opening: 'Resposta da válvula',
}
export type Test = keyof typeof tests
export const probes: Record<string, Test[]> = {
  Admissão: ['flow', 'seal', 'signal'],
  Partida: ['source', 'drop'],
  Arrefecimento: ['air', 'circulation', 'opening'],
}
export function reference(s: State): State {
  return { ...start(s.fault), params: { ...s.params, damage: 0 } }
}
export function probe(s: State, id: Test) {
  const observed = measures(s)[id],
    baseline = measures(reference(s))[id]
  return { id, observed, baseline, delta: observed - baseline, step: s.step }
}
export function advance(s: State): State {
  if (s.stopped) return s
  const { load, damage } = s.params
  const m = measures(s)
  const system = faults[s.fault].system
  const heat =
    system === 'Arrefecimento'
      ? bound(s.heat + 0.025 + 0.105 * load - 0.255 * m.rejection * s.heat)
      : s.fault === 'ground'
        ? bound(s.heat + load * m.drop * 0.26 - 0.03 * s.heat)
        : s.heat
  const reserve = system === 'Partida' ? bound(s.reserve - 0.032 * load * (1 + damage)) : s.reserve
  const next = tune(
    { ...s, step: s.step + 1, heat, reserve },
    { damage: damage + 0.048 * load * damage * (2 - damage) },
  )
  return {
    ...next,
    stopped:
      heat >= 0.88 ||
      (system === 'Partida' && measures(next).torque <= 0.12) ||
      (system === 'Admissão' && measures(next).reading <= 0.12),
  }
}
export function consequence(s: State) {
  if (s.stopped)
    return (
      'Limite didático atingido. Ensaio encerrado. Em ocorrência real, ' + riskMessage.toLowerCase()
    )
  return s.params.damage === 0 ? 'Referência sem falha injetada.' : faults[s.fault].effect
}
