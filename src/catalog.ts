export type Truck = {
  id: string
  model: string
  year: string
  axle: string
  motor: string
  tag: string
}
export const examples: Truck[] = [
  { id: 'demo-a', model: 'Volvo FH 540', year: '2022', axle: '6x4', motor: '', tag: 'Veículo 27' },
  { id: 'demo-b', model: 'Scania R 450', year: '2021', axle: '6x2', motor: '', tag: 'Veículo 18' },
]
export type Part = [name: string, description: string, aliases?: string]
export type Assembly = { name: string; system: string; items: Part[] }
export const catalog: Assembly[] = [
  {
    name: 'Filtro de ar',
    system: 'Admissão e turbo',
    items: [
      [
        'Carcaça do filtro',
        'Aloja o elemento filtrante e separa o fluxo de ar de entrada do ar já filtrado.',
        'caixa de ar',
      ],
      [
        'Elemento filtrante',
        'As dobras aumentam a área que retém partículas antes que o ar chegue ao motor.',
        'refil cartucho filtro de ar',
      ],
      [
        'Tampa da carcaça',
        'Fecha a extremidade da carcaça e ajuda a manter o elemento na posição correta.',
      ],
      [
        'Anel de vedação',
        'Ajuda a impedir a entrada de ar e poeira pela união entre a tampa e o corpo do filtro.',
        'junta o-ring borracha',
      ],
      [
        'Travas da tampa',
        'Mantêm a tampa apoiada contra a vedação. A quantidade e a forma dependem do conjunto.',
        'presilha fecho',
      ],
      [
        'Entrada de ar',
        'Recebe o ar do duto de captação e o direciona para o lado externo do elemento.',
        'bocal',
      ],
      ['Saída de ar', 'Liga a região de ar filtrado à tubulação de admissão do motor.', 'bocal'],
      [
        'Indicador de restrição',
        'Sinaliza a condição de restrição do fluxo de ar. A leitura precisa ser interpretada conforme a versão instalada.',
        'sensor',
      ],
    ],
  },
  {
    name: 'Circuito de admissão',
    system: 'Admissão e turbo',
    items: [
      [
        'Saída do compressor',
        'Direciona o ar comprimido pelo turbo para a linha do resfriador.',
        'turbina turbo',
      ],
      ['Duto de ar quente', 'Conduz o ar pressurizado até o resfriador.', 'mangueira tubo'],
      ['Luva de união', 'Conecta trechos do duto e acomoda pequenas variações de posição.', 'mangote'],
      ['Abraçadeira', 'Mantém a conexão do duto presa à união.', 'cinta'],
      [
        'Intercooler',
        'Reduz a temperatura do ar comprimido antes da entrada no motor.',
        'resfriador de ar',
      ],
      ['Duto de ar resfriado', 'Conduz o ar do resfriador ao coletor de admissão.', 'tubo frio'],
      ['Vedação do duto', 'Ajuda a conter o ar sob pressão na conexão.', 'junta anel'],
      ['Sensor de pressão', 'Informa ao módulo eletrônico a pressão do ar no circuito.', 'map'],
    ],
  },
  {
    name: 'Baterias',
    system: 'Partida e carga',
    items: [
      [
        'Bateria',
        'Armazena energia para a partida e para os consumidores elétricos. O conjunto real pode usar várias baterias.',
        'acumulador',
      ],
      ['Bandeja de suporte', 'Apoia a base da bateria e distribui seu peso.'],
      ['Fixador', 'Restringe o movimento da bateria durante a operação.', 'suporte haste'],
      [
        'Terminal positivo',
        'Ponto de conexão positivo da bateria, identificado pelo símbolo de soma.',
        'polo borne',
      ],
      [
        'Terminal negativo',
        'Ponto de conexão negativo da bateria. A topologia varia entre veículos.',
        'polo borne',
      ],
      ['Cabo de alimentação', 'Transporta energia da bateria ao circuito de distribuição.', 'chicote'],
      ['Cabo de massa', 'Oferece um caminho de retorno para a corrente elétrica.', 'terra aterramento'],
      ['Caixa de distribuição', 'Reúne conexões e proteções dos circuitos de alimentação.', 'fusíveis'],
    ],
  },
  {
    name: 'Partida e carga',
    system: 'Sistema elétrico',
    items: [
      [
        'Motor de partida',
        'Gira o motor a combustão no início da partida. O alternador é mostrado ao lado apenas para comparação.',
        'arranque burro de arranque',
      ],
      [
        'Solenoide de partida',
        'Comanda o engate do pinhão e o circuito de potência do motor de partida.',
        'automático',
      ],
      ['Flange de fixação', 'Posiciona o motor de partida no alojamento.', 'suporte'],
      [
        'Alternador',
        'Gera energia elétrica durante o funcionamento do motor e alimenta o sistema de carga.',
        'gerador',
      ],
      ['Polia do alternador', 'Transmite o movimento da correia ao alternador.'],
      [
        'Correia de acessórios',
        'Transmite rotação entre polias do sistema de acessórios. O trajeto é ilustrativo.',
      ],
      [
        'Tensor da correia',
        'Ajuda a manter a tensão da correia dentro da faixa de projeto.',
        'esticador',
      ],
      [
        'Conector do alternador',
        'Liga o alternador ao circuito de controle ou monitoramento.',
        'chicote',
      ],
    ],
  },
  {
    name: 'Radiador',
    system: 'Arrefecimento',
    items: [
      ['Radiador', 'Dissipa para o ar o calor do líquido que circula pelo motor.', 'colmeia'],
      ['Mangueira superior', 'Conecta a parte superior do radiador ao circuito do motor.', 'mangote'],
      [
        'Mangueira inferior',
        'Conecta a parte inferior do radiador ao circuito de circulação.',
        'mangote',
      ],
      ['Reservatório de expansão', 'Acomoda variações de volume do líquido de arrefecimento.', 'vaso'],
      [
        'Tampa do reservatório',
        'Veda o reservatório e pode regular a pressão do sistema. Nunca abra o circuito quente.',
      ],
      ['Sensor de nível', 'Monitora o nível de líquido no reservatório.'],
      [
        'Defletor de ar',
        'Canaliza o ar na região do ventilador para melhorar a troca térmica.',
        'carenagem',
      ],
      [
        'Ventilador',
        'Promove o fluxo de ar através do radiador. Pode entrar em movimento sem aviso.',
        'ventoinha hélice',
      ],
    ],
  },
  {
    name: 'Bomba d’água',
    system: 'Arrefecimento',
    items: [
      ['Bomba de água', 'O rotor impulsiona o líquido no circuito de arrefecimento.', 'bomba dagua'],
      ['Junta da bomba', 'Veda a união entre a bomba e seu alojamento.'],
      ['Carcaça da válvula', 'Aloja a válvula termostática e direciona o fluido.', 'cavalete'],
      [
        'Válvula termostática',
        'Modula a passagem de líquido conforme a temperatura do sistema.',
        'termostato',
      ],
      ['Vedação da válvula', 'Veda a interface da válvula com a carcaça.', 'anel junta'],
      [
        'Sensor de temperatura',
        'Mede a temperatura do fluido e envia o sinal ao módulo de controle.',
        'cebolinha',
      ],
      ['Conector do sensor', 'Liga o sensor de temperatura ao chicote elétrico.', 'plugue'],
      ['Tubo de retorno', 'Integra o caminho de retorno do líquido de arrefecimento.', 'mangueira'],
    ],
  },
]
type Route = [
  question: string,
  choices: string[],
  leads: string[],
  scene: number,
  part: number,
  critical?: boolean,
]
// Choices and evidence prompts use matching positions. All results are explicitly hypotheses.
export const routes: Record<string, Route> = {
  'Perda de força': [
    'Quando a perda de força apareceu?',
    ['Nas subidas ou com carga', 'Também no plano', 'Depois de uma manutenção'],
    [
      'Pedir à oficina que diferencie restrição no filtro de perda de pressão nos dutos.',
      'Pedir a avaliação do circuito de admissão e a comparação das leituras do sensor.',
      'Informar o serviço anterior para a oficina conferir a montagem e a vedação do conjunto.',
    ],
    0,
    1,
  ],
  'Restrição de ar': [
    'Quando apareceu a indicação?',
    ['Durante o uso', 'Após a troca do filtro'],
    [
      'Comparar a indicação de restrição com o ensaio previsto para a configuração.',
      'Conferir a aplicação do elemento e a leitura do indicador após o serviço.',
    ],
    0,
    7,
  ],
  'Ruído de ar': [
    'Onde o som foi percebido?',
    ['Na admissão, com o motor em carga', 'Nos freios ou no sistema pneumático', 'Origem desconhecida'],
    [
      'A oficina pode investigar vazamentos nas uniões e nos dutos de ar.',
      'O som pode estar relacionado ao sistema pneumático.',
      'É preciso descartar risco no sistema de freios.',
    ],
    1,
    2,
  ],
  'Alerta de pressão de admissão': [
    'Onde você viu o alerta?',
    ['No painel', 'Em relatório do scanner'],
    [
      'A oficina deve comparar a pressão efetiva e o sinal do sensor.',
      'Preservar o código bruto e identificar o módulo de origem antes de interpretar o alerta.',
    ],
    1,
    7,
  ],
  'Painel apagado': [
    'O que já estava sem energia?',
    ['Todo o veículo', 'Somente o painel'],
    [
      'Pedir à oficina uma avaliação da alimentação geral e da distribuição de energia.',
      'Separar um problema no circuito do painel de uma falha de alimentação geral.',
    ],
    2,
    7,
  ],
  'Motor não gira': [
    'O que ocorreu na última tentativa?',
    ['O painel acendeu', 'O painel ficou apagado', 'O motor girou, mas não pegou'],
    [
      'A oficina deve separar comando, autorização de partida e alimentação do arranque.',
      'O relato aponta para uma verificação de alimentação geral antes do arranque.',
      'Encaminhar para diagnóstico do motor. O relato não basta para indicar problema no arranque.',
    ],
    3,
    0,
  ],
  'Partida lenta': [
    'Como o problema se manifestou?',
    ['Piora progressiva', 'Falha intermitente'],
    [
      'Comparar capacidade de alimentação, perdas no circuito e desempenho do arranque.',
      'Registrar quando ocorreu a falha e avaliar conexões e alimentação em oficina.',
    ],
    2,
    0,
  ],
  'Alerta de carga': [
    'Como a luz se comportou?',
    ['Ficou acesa', 'Acendeu e apagou'],
    [
      'Solicitar avaliação do sistema de carga e distribuição antes de prosseguir.',
      'Pedir comparação entre geração de energia, conexão e monitoramento do circuito.',
    ],
    3,
    3,
  ],
  'Temperatura alta': ['Há risco térmico. ', [], [], 4, 0, true],
  'Alerta de nível do líquido': [
    'Houve outro sinal de aquecimento?',
    ['Não observei outro sinal', 'Houve aquecimento'],
    [
      'Pedir à oficina que compare o nível real com a indicação do sensor.',
      'Pode haver risco de superaquecimento.',
    ],
    4,
    5,
  ],
  'Vazamento de líquido': ['Há líquido de origem incerta.', [], [], 4, 3, true],
  'Temperatura oscilante': [
    'A indicação chegou à faixa de alerta?',
    ['Não chegou à faixa de alerta', 'Sim, atingiu a faixa de alerta'],
    [
      'A oficina precisa distinguir uma variação real de temperatura de uma falha de leitura.',
      'Pode haver risco de superaquecimento.',
    ],
    5,
    5,
  ],
}
export const symptoms = Object.keys(routes)
export const groups = ['Admissão e turbo', 'Partida e carga', 'Arrefecimento']
export const riskMessage =
  'Interrompa a viagem assim que puder parar com segurança. Siga o manual do veículo e acione assistência. Não tente inspecionar o conjunto, abrir o circuito quente ou fazer uma nova tentativa de partida. Em perigo imediato, chame a emergência local.'
export function assess(symptom: string, choice: number) {
  const route = routes[symptom]
  const risk =
    !route ||
    route[5] ||
    (symptom === symptoms[2] && choice !== 0) ||
    ([symptoms[9], symptoms[11]].includes(symptom) && choice !== 0)
  if (risk) return { risk: true, text: riskMessage, scene: -1, part: -1 }
  const [, answers, advice, scene, part] = route
  const valid = choice >= 0 && choice < answers.length
  const alt = symptom === symptoms[5] && choice === 1
  const outside = symptom === symptoms[5] && choice === 2
  return {
    risk: false,
    text: valid
      ? advice[choice]
      : 'Faltam informações para distinguir as hipóteses. Registre a mensagem do painel e encaminhe o relato à oficina.',
    scene: outside || !valid ? -1 : alt ? 2 : symptom === symptoms[0] && choice === 1 ? 1 : scene,
    part: alt ? 7 : symptom === symptoms[0] && choice === 1 ? 7 : part,
  }
}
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
export const img = (s: number, id: string | number = 'set') => asset('/pecas/' + s + '-' + id + '.webp')
