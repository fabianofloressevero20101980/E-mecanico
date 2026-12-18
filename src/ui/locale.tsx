import { createContext, useContext } from 'react'
const labels = {
  home: ['Visão geral', 'Vista general', 'Overview'],
  garage: ['Garagem', 'Garaje', 'Garage'],
  explore: ['Catálogo 3D', 'Catálogo 3D', '3D catalog'],
  diagnosis: ['Diagnóstico', 'Diagnóstico', 'Diagnostics'],
  records: ['Histórico', 'Historial', 'History'],
  trial: ['Casos guiados', 'Casos guiados', 'Guided cases'],
  bench: ['Bancada virtual', 'Banco virtual', 'Virtual lab'],
  orders: ['Prontuário', 'Historial de servicio', 'Service log'],
  check: ['Checklist', 'Inspección', 'Checklist'],
  models: ['Modelos 3D', 'Modelos 3D', '3D models'],
  group: ['Gestão', 'Gestión', 'Management'],
  tools: ['Oficina', 'Taller', 'Workshop'],
  training: ['Treinamento', 'Formación', 'Training'],
  overview: ['Painel da frota', 'Panel de flota', 'Fleet overview'],
  newCheck: ['Novo checklist', 'Nueva inspección', 'New checklist'],
  newOrder: ['Abrir OS', 'Crear orden', 'Open order'],
  vehicles: ['Veículos', 'Vehículos', 'Vehicles'],
  active: ['OS abertas', 'Órdenes abiertas', 'Open orders'],
  alerts: ['Inspeções pendentes', 'Inspecciones pendientes', 'Open findings'],
  spent: ['Custo realizado', 'Coste registrado', 'Service costs'],
  systems: ['Sistemas mecânicos', 'Sistemas mecánicos', 'Mechanical systems'],
  demo: ['Demonstração', 'Demostración', 'Demo'],
  real: ['Frota cadastrada', 'Flota registrada', 'Registered fleet'],
  local: ['Dados locais', 'Datos locales', 'Local data'],
  vehicle: ['Veículo selecionado', 'Vehículo seleccionado', 'Selected vehicle'],
  emptyGroup: [
    'Sem registros neste grupo.',
    'Sin registros en este grupo.',
    'No records in this group.',
  ],
  exampleMap: [
    'Referência genérica · Iveco S-Way',
    'Referencia genérica · Iveco S-Way',
    'Generic reference · Iveco S-Way',
  ],
  map: ['Mapa do veículo', 'Mapa del vehículo', 'Vehicle map'],
  actions: ['Ações rápidas', 'Acciones rápidas', 'Quick actions'],
  recent: ['Atividade recente', 'Actividad reciente', 'Recent activity'],
  noEvents: [
    'Nenhum registro neste veículo.',
    'Sin registros para este vehículo.',
    'No records for this vehicle.',
  ],
  offline: ['Sem conexão', 'Sin conexión', 'Offline'],
  install: ['Ajuda e instalação', 'Ayuda e instalación', 'Help & install'],
  settings: ['Preferências', 'Preferencias', 'Settings'],
  menu: ['Mais', 'Más', 'More'],
  theme: ['Alternar tema', 'Cambiar tema', 'Switch theme'],
  search: ['Buscar peça ou sintoma', 'Buscar pieza o síntoma', 'Search parts or symptoms'],
  lang: ['Idioma', 'Idioma', 'Language'],
  guide: ['Imagem ilustrativa', 'Imagen ilustrativa', 'Illustrative image'],
  close: ['Fechar', 'Cerrar', 'Close'],
}
export const locales = ['pt-BR', 'es-ES', 'en-US'] as const
export type Language = (typeof locales)[number]
export const Locale = createContext<Language>('pt-BR')
export function useText() {
  const lang = useContext(Locale)
  const t = (key: keyof typeof labels) => labels[key][locales.indexOf(lang)] ?? labels[key][0]
  const money = (cents: number) =>
    new Intl.NumberFormat(lang, { style: 'currency', currency: 'BRL' }).format(cents / 100)
  const number = (num: number) => new Intl.NumberFormat(lang).format(num)
  return { t, money, number, lang }
}
