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
  scene: number
  part: number
  outcome?: string
}
export type Page = 'explore' | 'diagnosis' | 'records' | 'garage'
export const id = () =>
  crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)
export function useLocal<T>(key: string, initial: T) {
  const name = 'eixo3d.1.' + key
  const [value, setValue] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(name) ?? 'null') ?? initial
    } catch {
      return initial
    }
  })
  const save = (next: T) => {
    try {
      localStorage.setItem(name, JSON.stringify(next))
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
    'EIXO 3D  /  RELATO PARA A OFICINA',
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
