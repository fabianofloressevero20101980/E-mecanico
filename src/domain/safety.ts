import { routeFor } from './routes.ts'
export const riskMessage =
  'Interrompa a viagem assim que puder parar com segurança. Siga o manual do veículo e acione assistência. Não tente inspecionar o conjunto, abrir o circuito quente ou fazer uma nova tentativa de partida. Em perigo imediato, chame a emergência local.'

// Autoridade local. Nunca inferir ausência de risco pela falta de uma leitura.
export function assess(symptom: string, choiceId: string) {
  const route = routeFor(symptom)
  const answer = route?.choices.find((c) => c.id === choiceId)
  const required: Record<string, string> = { 'air-noise': 'intake', level: 'alone', unstable: 'below' }
  if (!route || route.critical || (required[route.id] && answer?.id !== required[route.id]))
    return { risk: true, text: riskMessage, partId: null }
  return {
    risk: false,
    text:
      answer?.advice ??
      'Faltam informações para distinguir as hipóteses. Registre a mensagem do painel e encaminhe o relato à oficina.',
    partId: answer?.partId ?? null,
  }
}
