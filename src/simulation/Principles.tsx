import type { Circuit } from './exercise'

const lessons = {
  Admissão: {
    principle:
      'A pressão dinâmica varia com o quadrado da velocidade para uma mesma densidade. Aqui a demanda é um indicador de fluxo. A perda no filtro cresce de forma quadrática e a fuga no duto afeta a retenção. O erro do sensor afeta só o sinal.',
    practice:
      'Compare dois níveis de demanda. Se a pressão virtual permanecer alta e apenas a leitura MAP cair, investigue a cadeia de medição no exercício.',
    source: 'NASA Glenn · Dynamic Pressure',
    url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/dynamic-pressure/',
  },
  Partida: {
    principle:
      'Em uma fonte com resistência interna, a tensão nos terminais diminui sob carga. Uma resistência no retorno também reduz a tensão disponível no arranque. A bancada separa esses dois efeitos e acumula consumo entre passos.',
    practice:
      'Compare fonte e retorno no mesmo passo. Reinicie antes de repetir o ensaio para eliminar o efeito da reserva consumida. A referência começa com reserva cheia.',
    source: 'OpenStax · College Physics 2e, seção 21.2',
    url: 'https://openstax.org/books/college-physics-2e/pages/21-2-electromotive-force-terminal-voltage',
  },
  Arrefecimento: {
    principle:
      'O movimento de um fluido transporta energia. Na bancada, o calor aumenta com a demanda e diminui com a circulação, a passagem pela válvula e o fluxo de ar no radiador.',
    practice:
      'Mude o fluxo frontal mantendo os demais controles. Compare a resposta do ventilador com a da bomba. Observe a troca térmica imediatamente e o calor acumulado ao avançar.',
    source: 'OpenStax · College Physics 2e, seção 14.6',
    url: 'https://openstax.org/books/college-physics-2e/pages/14-6-convection',
  },
}
export function Principles({ system }: { system: Circuit }) {
  const lesson = lessons[system]
  return (
    <details className="principle">
      <summary>Como interpretar os índices</summary>
      <p>{lesson.principle}</p>
      <p>{lesson.practice}</p>
      <small>
        Os coeficientes foram escolhidos para ensino e não correspondem a dados de fábrica. Referência
        de física geral disponível com internet.
      </small>
      <a target="_blank" rel="noopener noreferrer" href={lesson.url}>
        {lesson.source}
      </a>
    </details>
  )
}
