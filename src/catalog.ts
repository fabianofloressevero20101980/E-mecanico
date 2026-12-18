import { legacy } from './domain/legacy.ts'
export { examples, type Truck } from './domain/vehicles.ts'
export { groups, routes, routeFor, symptoms } from './domain/routes.ts'
export { assess, riskMessage } from './domain/safety.ts'
export type Part = { id: string; name: string; description: string; aliases?: string }
export type Assembly = { id: string; name: string; system: string; group: string; items: Part[] }
export const catalog: Assembly[] = [
  {
    id: 'filter',
    group: 'Admissão e turbo',
    name: 'Filtro de ar',
    system: 'Admissão e turbo',
    items: [
      {
        id: 'filter.housing',
        name: 'Carcaça do filtro',
        description: 'Aloja o elemento filtrante e separa o fluxo de ar de entrada do ar já filtrado.',
        aliases: 'caixa de ar',
      },
      {
        id: 'filter.element',
        name: 'Elemento filtrante',
        description: 'As dobras aumentam a área que retém partículas antes que o ar chegue ao motor.',
        aliases: 'refil cartucho filtro de ar',
      },
      {
        id: 'filter.cover',
        name: 'Tampa da carcaça',
        description: 'Fecha a extremidade da carcaça e ajuda a manter o elemento na posição correta.',
      },
      {
        id: 'filter.seal',
        name: 'Anel de vedação',
        description:
          'Ajuda a impedir a entrada de ar e poeira pela união entre a tampa e o corpo do filtro.',
        aliases: 'junta o-ring borracha',
      },
      {
        id: 'filter.clips',
        name: 'Travas da tampa',
        description:
          'Mantêm a tampa apoiada contra a vedação. A quantidade e a forma dependem do conjunto.',
        aliases: 'presilha fecho',
      },
      {
        id: 'filter.inlet',
        name: 'Entrada de ar',
        description: 'Recebe o ar do duto de captação e o direciona para o lado externo do elemento.',
        aliases: 'bocal',
      },
      {
        id: 'filter.outlet',
        name: 'Saída de ar',
        description: 'Liga a região de ar filtrado à tubulação de admissão do motor.',
        aliases: 'bocal',
      },
      {
        id: 'filter.indicator',
        name: 'Indicador de restrição',
        description:
          'Sinaliza a condição de restrição do fluxo de ar. A leitura precisa ser interpretada conforme a versão instalada.',
        aliases: 'sensor',
      },
    ],
  },
  {
    id: 'intake',
    group: 'Admissão e turbo',
    name: 'Circuito de admissão',
    system: 'Admissão e turbo',
    items: [
      {
        id: 'intake.compressor',
        name: 'Saída do compressor',
        description: 'Direciona o ar comprimido pelo turbo para a linha do resfriador.',
        aliases: 'turbina turbo',
      },
      {
        id: 'intake.hot-hose',
        name: 'Duto de ar quente',
        description: 'Conduz o ar pressurizado até o resfriador.',
        aliases: 'mangueira tubo',
      },
      {
        id: 'intake.coupling',
        name: 'Luva de união',
        description: 'Conecta trechos do duto e acomoda pequenas variações de posição.',
        aliases: 'mangote',
      },
      {
        id: 'intake.clamp',
        name: 'Abraçadeira',
        description: 'Mantém a conexão do duto presa à união.',
        aliases: 'cinta',
      },
      {
        id: 'intake.cooler',
        name: 'Intercooler',
        description: 'Reduz a temperatura do ar comprimido antes da entrada no motor.',
        aliases: 'resfriador de ar',
      },
      {
        id: 'intake.cold-hose',
        name: 'Duto de ar resfriado',
        description: 'Conduz o ar do resfriador ao coletor de admissão.',
        aliases: 'tubo frio',
      },
      {
        id: 'intake.gasket',
        name: 'Vedação do duto',
        description: 'Ajuda a conter o ar sob pressão na conexão.',
        aliases: 'junta anel',
      },
      {
        id: 'intake.map',
        name: 'Sensor de pressão',
        description: 'Informa ao módulo eletrônico a pressão do ar no circuito.',
        aliases: 'map',
      },
    ],
  },
  {
    id: 'battery',
    group: 'Partida e carga',
    name: 'Baterias',
    system: 'Partida e carga',
    items: [
      {
        id: 'battery.cell',
        name: 'Bateria',
        description:
          'Armazena energia para a partida e para os consumidores elétricos. O conjunto real pode usar várias baterias.',
        aliases: 'acumulador',
      },
      {
        id: 'battery.tray',
        name: 'Bandeja de suporte',
        description: 'Apoia a base da bateria e distribui seu peso.',
      },
      {
        id: 'battery.brace',
        name: 'Fixador',
        description: 'Restringe o movimento da bateria durante a operação.',
        aliases: 'suporte haste',
      },
      {
        id: 'battery.positive',
        name: 'Terminal positivo',
        description: 'Ponto de conexão positivo da bateria, identificado pelo símbolo de soma.',
        aliases: 'polo borne',
      },
      {
        id: 'battery.negative',
        name: 'Terminal negativo',
        description: 'Ponto de conexão negativo da bateria. A topologia varia entre veículos.',
        aliases: 'polo borne',
      },
      {
        id: 'battery.supply',
        name: 'Cabo de alimentação',
        description: 'Transporta energia da bateria ao circuito de distribuição.',
        aliases: 'chicote',
      },
      {
        id: 'battery.ground',
        name: 'Cabo de massa',
        description: 'Oferece um caminho de retorno para a corrente elétrica.',
        aliases: 'terra aterramento',
      },
      {
        id: 'battery.distribution',
        name: 'Caixa de distribuição',
        description: 'Reúne conexões e proteções dos circuitos de alimentação.',
        aliases: 'fusíveis',
      },
    ],
  },
  {
    id: 'drive',
    group: 'Partida e carga',
    name: 'Partida e carga',
    system: 'Sistema elétrico',
    items: [
      {
        id: 'drive.starter',
        name: 'Motor de partida',
        description:
          'Gira o motor a combustão no início da partida. O alternador é mostrado ao lado apenas para comparação.',
        aliases: 'arranque burro de arranque',
      },
      {
        id: 'drive.solenoid',
        name: 'Solenoide de partida',
        description: 'Comanda o engate do pinhão e o circuito de potência do motor de partida.',
        aliases: 'automático',
      },
      {
        id: 'drive.flange',
        name: 'Flange de fixação',
        description: 'Posiciona o motor de partida no alojamento.',
        aliases: 'suporte',
      },
      {
        id: 'drive.alternator',
        name: 'Alternador',
        description:
          'Gera energia elétrica durante o funcionamento do motor e alimenta o sistema de carga.',
        aliases: 'gerador',
      },
      {
        id: 'drive.pulley',
        name: 'Polia do alternador',
        description: 'Transmite o movimento da correia ao alternador.',
      },
      {
        id: 'drive.belt',
        name: 'Correia de acessórios',
        description:
          'Transmite rotação entre polias do sistema de acessórios. O trajeto é ilustrativo.',
      },
      {
        id: 'drive.tensioner',
        name: 'Tensor da correia',
        description: 'Ajuda a manter a tensão da correia dentro da faixa de projeto.',
        aliases: 'esticador',
      },
      {
        id: 'drive.plug',
        name: 'Conector do alternador',
        description: 'Liga o alternador ao circuito de controle ou monitoramento.',
        aliases: 'chicote',
      },
    ],
  },
  {
    id: 'radiator',
    group: 'Arrefecimento',
    name: 'Radiador',
    system: 'Arrefecimento',
    items: [
      {
        id: 'radiator.core',
        name: 'Radiador',
        description: 'Dissipa para o ar o calor do líquido que circula pelo motor.',
        aliases: 'colmeia',
      },
      {
        id: 'radiator.upper',
        name: 'Mangueira superior',
        description: 'Conecta a parte superior do radiador ao circuito do motor.',
        aliases: 'mangote',
      },
      {
        id: 'radiator.lower',
        name: 'Mangueira inferior',
        description: 'Conecta a parte inferior do radiador ao circuito de circulação.',
        aliases: 'mangote',
      },
      {
        id: 'radiator.reservoir',
        name: 'Reservatório de expansão',
        description: 'Acomoda variações de volume do líquido de arrefecimento.',
        aliases: 'vaso',
      },
      {
        id: 'radiator.cap',
        name: 'Tampa do reservatório',
        description:
          'Veda o reservatório e pode regular a pressão do sistema. Nunca abra o circuito quente.',
      },
      {
        id: 'radiator.level',
        name: 'Sensor de nível',
        description: 'Monitora o nível de líquido no reservatório.',
      },
      {
        id: 'radiator.shroud',
        name: 'Defletor de ar',
        description: 'Canaliza o ar na região do ventilador para melhorar a troca térmica.',
        aliases: 'carenagem',
      },
      {
        id: 'radiator.fan',
        name: 'Ventilador',
        description: 'Promove o fluxo de ar através do radiador. Pode entrar em movimento sem aviso.',
        aliases: 'ventoinha hélice',
      },
    ],
  },
  {
    id: 'pump',
    group: 'Arrefecimento',
    name: 'Bomba d’água',
    system: 'Arrefecimento',
    items: [
      {
        id: 'pump.rotor',
        name: 'Bomba de água',
        description: 'O rotor impulsiona o líquido no circuito de arrefecimento.',
        aliases: 'bomba dagua',
      },
      {
        id: 'pump.gasket',
        name: 'Junta da bomba',
        description: 'Veda a união entre a bomba e seu alojamento.',
      },
      {
        id: 'pump.housing',
        name: 'Carcaça da válvula',
        description: 'Aloja a válvula termostática e direciona o fluido.',
        aliases: 'cavalete',
      },
      {
        id: 'pump.thermostat',
        name: 'Válvula termostática',
        description: 'Modula a passagem de líquido conforme a temperatura do sistema.',
        aliases: 'termostato',
      },
      {
        id: 'pump.seal',
        name: 'Vedação da válvula',
        description: 'Veda a interface da válvula com a carcaça.',
        aliases: 'anel junta',
      },
      {
        id: 'pump.sensor',
        name: 'Sensor de temperatura',
        description: 'Mede a temperatura do fluido e envia o sinal ao módulo de controle.',
        aliases: 'cebolinha',
      },
      {
        id: 'pump.plug',
        name: 'Conector do sensor',
        description: 'Liga o sensor de temperatura ao chicote elétrico.',
        aliases: 'plugue',
      },
      {
        id: 'pump.return',
        name: 'Tubo de retorno',
        description: 'Integra o caminho de retorno do líquido de arrefecimento.',
        aliases: 'mangueira',
      },
    ],
  },
]
// Converte o ID em coordenadas somente na borda do visualizador.
export function locate(partId?: string | null) {
  const scene = catalog.findIndex((s) => s.items.some((p) => p.id === partId))
  const part = catalog[scene]?.items.findIndex((p) => p.id === partId) ?? -1
  return { scene, part }
}
export const sceneOf = (assemblyId: string) => catalog.findIndex((s) => s.id === assemblyId)
export const originalSlot = (scene: number) => legacy.findIndex((s) => s.id === catalog[scene].id)
export const basic = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, '')
// A cópia para download contém os arquivos de imagem dentro do próprio HTML.
declare const __EIXO_IMAGES__: Record<string, string> | undefined
export function asset(path: string) {
  return typeof __EIXO_IMAGES__ === 'undefined' ? path : __EIXO_IMAGES__[path]
}

export function img(scene: number, part: string | number = 'set') {
  const slot = originalSlot(scene)
  const key =
    typeof part === 'number' ? legacy[slot].parts.indexOf(catalog[scene].items[part].id) : part
  return asset('/pecas/' + slot + '-' + key + '.webp')
}
