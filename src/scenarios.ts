export type Scenario = {
  id: 'power' | 'slow' | 'heat'
  symptom: string
  hint: string
  story: string
  possible: Partial<Record<string, string>>
}
export const scenarios: Scenario[] = [
  {
    id: 'power',
    symptom: 'Perda de força',
    hint: 'O caminhão perde potência na subida.',
    story: 'Em uma subida com carga, o caminhão perdeu força. No plano, o desempenho voltou ao normal.',
    possible: {
      load: 'Um filtro saturado pode limitar a entrada de ar. Peça à oficina que verifique a restrição no filtro e procure perdas de pressão nos dutos do turbo.',
      level:
        'O sensor pode indicar pressão incorreta. Peça à oficina que compare a leitura com a pressão real do circuito de admissão.',
      service:
        'Uma vedação pode ter ficado fora de posição. Informe à oficina qual serviço foi feito para que ela confira a montagem e a vedação.',
    },
  },
  {
    id: 'slow',
    symptom: 'Partida lenta',
    hint: 'O motor gira cada vez mais devagar.',
    story:
      'Ao longo da semana, o motor girou cada vez mais devagar na partida. O painel continuou acendendo.',
    possible: {
      gradual:
        'A bateria pode estar perdendo capacidade. Peça à oficina que avalie a bateria, as perdas nos cabos e o desempenho do motor de partida.',
      intermittent:
        'Um mau contato pode afetar a partida mesmo com carga na bateria. Conte à oficina quando a falha ocorreu e peça uma avaliação das conexões.',
    },
  },
  {
    id: 'heat',
    symptom: 'Temperatura alta',
    hint: 'O painel indica superaquecimento.',
    story: 'O aviso vermelho de temperatura acendeu. O motorista já parou em um local seguro.',
    possible: {},
  },
]
