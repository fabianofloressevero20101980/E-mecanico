export type Choice = { id: string; label: string; advice: string; partId: string | null }
export type Route = {
  id: string
  name: string
  group: string
  assembly: string
  question: string
  critical: boolean
  choices: Choice[]
}
export const groups = ['Admissão e turbo', 'Partida e carga', 'Arrefecimento']
export const routes: Route[] = [
  {
    id: 'power',
    name: 'Perda de força',
    group: 'Admissão e turbo',
    assembly: 'filter',
    question: 'Quando a perda de força apareceu?',
    critical: false,
    choices: [
      {
        id: 'load',
        label: 'Nas subidas ou com carga',
        advice: 'Pedir à oficina que diferencie restrição no filtro de perda de pressão nos dutos.',
        partId: 'filter.element',
      },
      {
        id: 'level',
        label: 'Também no plano',
        advice: 'Pedir a avaliação do circuito de admissão e a comparação das leituras do sensor.',
        partId: 'intake.map',
      },
      {
        id: 'service',
        label: 'Depois de uma manutenção',
        advice:
          'Informar o serviço anterior para a oficina conferir a montagem e a vedação do conjunto.',
        partId: 'filter.element',
      },
    ],
  },
  {
    id: 'restriction',
    name: 'Restrição de ar',
    group: 'Admissão e turbo',
    assembly: 'filter',
    question: 'Quando apareceu a indicação?',
    critical: false,
    choices: [
      {
        id: 'running',
        label: 'Durante o uso',
        advice: 'Comparar a indicação de restrição com o ensaio previsto para a configuração.',
        partId: 'filter.indicator',
      },
      {
        id: 'replaced',
        label: 'Após a troca do filtro',
        advice: 'Conferir a aplicação do elemento e a leitura do indicador após o serviço.',
        partId: 'filter.indicator',
      },
    ],
  },
  {
    id: 'air-noise',
    name: 'Ruído de ar',
    group: 'Admissão e turbo',
    assembly: 'intake',
    question: 'Onde o som foi percebido?',
    critical: false,
    choices: [
      {
        id: 'intake',
        label: 'Na admissão, com o motor em carga',
        advice: 'A oficina pode investigar vazamentos nas uniões e nos dutos de ar.',
        partId: 'intake.coupling',
      },
      {
        id: 'pneumatic',
        label: 'Nos freios ou no sistema pneumático',
        advice: 'O som pode estar relacionado ao sistema pneumático.',
        partId: null,
      },
      {
        id: 'uncertain',
        label: 'Origem desconhecida',
        advice: 'É preciso descartar risco no sistema de freios.',
        partId: null,
      },
    ],
  },
  {
    id: 'boost',
    name: 'Alerta de pressão de admissão',
    group: 'Admissão e turbo',
    assembly: 'intake',
    question: 'Onde você viu o alerta?',
    critical: false,
    choices: [
      {
        id: 'panel',
        label: 'No painel',
        advice: 'A oficina deve comparar a pressão efetiva e o sinal do sensor.',
        partId: 'intake.map',
      },
      {
        id: 'scan',
        label: 'Em relatório do scanner',
        advice:
          'Preservar o código bruto e identificar o módulo de origem antes de interpretar o alerta.',
        partId: 'intake.map',
      },
    ],
  },
  {
    id: 'panel',
    name: 'Painel apagado',
    group: 'Partida e carga',
    assembly: 'battery',
    question: 'O que já estava sem energia?',
    critical: false,
    choices: [
      {
        id: 'all',
        label: 'Todo o veículo',
        advice: 'Pedir à oficina uma avaliação da alimentação geral e da distribuição de energia.',
        partId: 'battery.distribution',
      },
      {
        id: 'panel',
        label: 'Somente o painel',
        advice: 'Separar um problema no circuito do painel de uma falha de alimentação geral.',
        partId: 'battery.distribution',
      },
    ],
  },
  {
    id: 'no-crank',
    name: 'Motor não gira',
    group: 'Partida e carga',
    assembly: 'drive',
    question: 'O que ocorreu na última tentativa?',
    critical: false,
    choices: [
      {
        id: 'lit',
        label: 'O painel acendeu',
        advice: 'A oficina deve separar comando, autorização de partida e alimentação do arranque.',
        partId: 'drive.starter',
      },
      {
        id: 'unlit',
        label: 'O painel ficou apagado',
        advice: 'O relato aponta para uma verificação de alimentação geral antes do arranque.',
        partId: 'battery.distribution',
      },
      {
        id: 'cranking',
        label: 'O motor girou, mas não pegou',
        advice:
          'Encaminhar para diagnóstico do motor. O relato não basta para indicar problema no arranque.',
        partId: null,
      },
    ],
  },
  {
    id: 'slow',
    name: 'Partida lenta',
    group: 'Partida e carga',
    assembly: 'battery',
    question: 'Como o problema se manifestou?',
    critical: false,
    choices: [
      {
        id: 'gradual',
        label: 'Piora progressiva',
        advice: 'Comparar capacidade de alimentação, perdas no circuito e desempenho do arranque.',
        partId: 'battery.cell',
      },
      {
        id: 'intermittent',
        label: 'Falha intermitente',
        advice: 'Registrar quando ocorreu a falha e avaliar conexões e alimentação em oficina.',
        partId: 'battery.cell',
      },
    ],
  },
  {
    id: 'charge',
    name: 'Alerta de carga',
    group: 'Partida e carga',
    assembly: 'drive',
    question: 'Como a luz se comportou?',
    critical: false,
    choices: [
      {
        id: 'steady',
        label: 'Ficou acesa',
        advice: 'Solicitar avaliação do sistema de carga e distribuição antes de prosseguir.',
        partId: 'drive.alternator',
      },
      {
        id: 'intermittent',
        label: 'Acendeu e apagou',
        advice: 'Pedir comparação entre geração de energia, conexão e monitoramento do circuito.',
        partId: 'drive.alternator',
      },
    ],
  },
  {
    id: 'heat',
    name: 'Temperatura alta',
    group: 'Arrefecimento',
    assembly: 'radiator',
    question: 'Há risco térmico. ',
    critical: true,
    choices: [],
  },
  {
    id: 'level',
    name: 'Alerta de nível do líquido',
    group: 'Arrefecimento',
    assembly: 'radiator',
    question: 'Houve outro sinal de aquecimento?',
    critical: false,
    choices: [
      {
        id: 'alone',
        label: 'Não observei outro sinal',
        advice: 'Pedir à oficina que compare o nível real com a indicação do sensor.',
        partId: 'radiator.level',
      },
      {
        id: 'hot',
        label: 'Houve aquecimento',
        advice: 'Pode haver risco de superaquecimento.',
        partId: null,
      },
    ],
  },
  {
    id: 'leak',
    name: 'Vazamento de líquido',
    group: 'Arrefecimento',
    assembly: 'radiator',
    question: 'Há líquido de origem incerta.',
    critical: true,
    choices: [],
  },
  {
    id: 'unstable',
    name: 'Temperatura oscilante',
    group: 'Arrefecimento',
    assembly: 'pump',
    question: 'A indicação chegou à faixa de alerta?',
    critical: false,
    choices: [
      {
        id: 'below',
        label: 'Não chegou à faixa de alerta',
        advice:
          'A oficina precisa distinguir uma variação real de temperatura de uma falha de leitura.',
        partId: 'pump.sensor',
      },
      {
        id: 'alert',
        label: 'Sim, atingiu a faixa de alerta',
        advice: 'Pode haver risco de superaquecimento.',
        partId: null,
      },
    ],
  },
]
export function routeFor(key: string) {
  return routes.find((r) => r.id === key || r.name === key)
}
export const symptoms = routes.map((r) => r.name)
