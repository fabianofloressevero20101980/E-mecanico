import { useState } from 'react'
import type { Truck } from './catalog'
export type Case = {
  id: string
  date: string
  truck: Truck
  symptom: string
  answer: string
  text: string
  risk: boolean
  note: string
  symptomId: string
  choiceId: string
  partId: string | null
  outcome?: string
  simulated?: boolean
  guided?: boolean
}
export type Page =
  | 'home'
  | 'orders'
  | 'check'
  | 'bench'
  | 'models'
  | 'trial'
  | 'explore'
  | 'diagnosis'
  | 'records'
  | 'garage'
export const trialBuild = import.meta.env.MODE === 'teste'
export const portable = trialBuild && !['https:', 'http:'].includes(location.protocol)
export const id = () =>
  crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)
export function useLocal<T>(key: string, initial: T) {
  const name = (trialBuild ? 'eixo3d.teste.2.' : 'eixo3d.2.') + key
  const [value, setValue] = useState<T>(() => {
    if (portable) return initial
    try {
      return JSON.parse(localStorage.getItem(name) ?? 'null') ?? initial
    } catch {
      return initial
    }
  })
  const save = (next: T) => {
    try {
      if (!portable) localStorage.setItem(name, JSON.stringify(next))
      setValue(next)
      return true
    } catch {
      alert(
        'Não foi possível salvar neste navegador. Confira o espaço e as permissões de armazenamento.',
      )
      return false
    }
  }
  return [value, save] as const
}
export const vehicle = (t: Truck) =>
  [t.model, t.year, t.axle, t.motor, t.tag].filter(Boolean).join(' · ')
export const date = (s: string) =>
  new Date(s).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
export function report(c: Case) {
  return [
    c.simulated || c.truck.origin === 'demo'
      ? 'EIXO 3D  /  SIMULAÇÃO • CASO FICTÍCIO'
      : 'EIXO 3D  /  RELATO PARA A OFICINA',
    date(c.date),
    vehicle(c.truck),
    '',
    c.symptom,
    c.answer,
    c.note,
    '',
    c.risk ? 'ALERTA DE SEGURANÇA' : 'PONTO A INVESTIGAR',
    c.text,
    '',
    c.outcome ? 'DESFECHO INFORMADO\n' + c.outcome : 'Situação em aberto.',
    '',
    'Triagem ilustrativa. Validar o veículo, os componentes e a causa com profissional habilitado. Este registro não libera a circulação.',
  ].join('\n')
}
