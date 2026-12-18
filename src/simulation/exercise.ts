import { faults, probe, probes, start, tune, type Fault, type Test } from './engine.ts'

export type Circuit = (typeof faults)[Fault]['system']
export const situations: Record<Circuit, string> = {
  Admissão:
    'A pressão indicada cai quando aumenta a demanda. É uma perda no circuito ou um desvio de leitura?',
  Partida:
    'O motor de partida virtual entrega pouco esforço. Em qual trecho se concentra a perda elétrica?',
  Arrefecimento:
    'O calor se acumula no bloco. Falta passagem de ar, circulação do líquido ou abertura da válvula?',
}
export function candidates(system: Circuit) {
  return (Object.keys(faults) as Fault[]).filter((f) => faults[f].system === system)
}
export function puzzle(system: Circuit, sample: number) {
  const pool = candidates(system)
  return pool[Math.min(pool.length - 1, Math.floor(Math.max(0, Math.min(1, sample)) * pool.length))]
}
// O par de operações mantém a mesma falha. Só a demanda e o ar frontal mudam.
export function pair(fault: Fault, test: Test) {
  if (!probes[faults[fault].system].includes(test)) throw Error('Ensaio de outro circuito.')
  const base = tune(start(fault), { damage: 0.65 })
  const thermal = faults[fault].system === 'Arrefecimento'
  return {
    id: test,
    first: probe(tune(base, { load: thermal ? 0.7 : 0.25, wind: 0.1 }), test),
    second: probe(tune(base, { load: thermal ? 0.7 : 0.9, wind: 0.85 }), test),
  }
}
export function review(hidden: Fault, guess: Fault, evidence: Test, tested: Test[]) {
  const system = faults[hidden].system
  if (
    !candidates(system).includes(guess) ||
    !tested.includes(evidence) ||
    new Set(tested.filter((id) => probes[system].includes(id))).size < 2
  )
    throw Error('Compare ao menos dois ensaios do circuito e selecione a evidência.')
  const expected = faults[hidden].test
  const support = pair(hidden, expected)
  const cited = pair(hidden, evidence)
  const correct = hidden === guess
  return {
    correct,
    supported: evidence === expected,
    support,
    cited,
    expected,
    alternative: correct
      ? faults[hidden].compare
      : 'A sua hipótese produziria outro padrão. ' + faults[guess].compare,
  }
}
