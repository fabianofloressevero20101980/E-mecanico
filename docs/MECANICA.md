# Fundamentos e limites da bancada

## Identificação e evidência

A página [IVECO S-Way Brasil](https://www.iveco.com/brasil/Pesados-S-Way) identifica a linha comercial. Apenas o nome foi usado como referência para o primeiro perfil. A imagem sintética gerada para a demonstração, os pontos do mapa e as malhas genéricas não certificam localização, montagem ou compatibilidade. Volvo FH 540 e Scania R 450 são nomes mantidos do catálogo anterior. Nenhuma curva, especificação, instrução de reparo ou tabela de fabricante foi incorporada. As imagens importadas são fornecidas pelo usuário e ficam no navegador.

## O que medir no exercício

| Hipótese injetada | Ensaio para distinguir | Interpretação dentro da bancada |
| --- | --- | --- |
| Filtro saturado | Diferencial no filtro | A perda cresce de forma quadrática com a demanda virtual antes do compressor. |
| Fuga no mangote | Retenção nos dutos | A pressão entregue diminui após o compressor, mesmo com diferencial normal no filtro. |
| Desvio do sensor MAP | Desvio do sinal | A leitura diverge da pressão calculada sem perda na vedação. |
| Baixa reserva elétrica | Reserva sob carga | A queda se concentra na fonte. Repetir ciclos na bancada livre também consome a reserva. |
| Resistência no retorno | Perda no retorno | A fonte e o circuito de retorno exibem padrões diferentes. A resistência localizada aumenta o calor calculado. |
| Ventilação insuficiente | Fluxo na colmeia | Mais fluxo frontal compensa parte da limitação. |
| Baixa circulação | Vazão da bomba | Mais fluxo frontal não corrige a limitação de transporte pelo líquido. |
| Válvula com abertura limitada | Resposta da válvula | A passagem ao radiador fica limitada mesmo com índice normal da bomba. |

## Evolução e comparação

O estado tem demanda, intensidade de falha, fluxo frontal, calor, reserva, passo e bloqueio. O motor opera com índices entre zero e um, exibidos em escala de 0 a 100. A fórmula de cada índice está em [engine.ts](../src/simulation/engine.ts). Um passo acrescenta dano em função da demanda e da falha atual. Uma falha zerada permanece zerada. No circuito térmico, o balanço discreto soma aporte de calor e subtrai a dissipação estimada. A capacidade de dissipação combina circulação, abertura e ventilação. No circuito de partida, o esforço é limitado pela reserva da fonte e pela perda no retorno. O sinal MAP pode divergir da pressão calculada.

Os controles não correspondem a tempo, rotação, tensão, pressão, temperatura ou percentual de vida útil do veículo. Todos os coeficientes e limites internos são pedagógicos. A bancada encerra o ensaio ao cruzar um limite virtual e exige reinício. O comparador começa com o estado inicial sem falha, sob os mesmos controles de demanda e ar. Uma diferença na bancada livre também pode refletir a reserva já consumida. O desafio usa ensaios pareados com o estado reiniciado para isolar essa variável.

As hipóteses são isoladas e os ensaios não têm ruído. Veículos reais podem ter falhas simultâneas, compensações eletrônicas e instrumentos imprecisos. Não replique manobras ou ensaios em campo. O mapa de rodas e freios encaminha a observações de segurança. Não há simulação validada desse sistema.

## Referências públicas verificáveis

- [NASA Glenn Research Center · Dynamic Pressure](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/dynamic-pressure/) aborda a dependência quadrática da pressão dinâmica com a velocidade. Essa relação inspira a curva didática e não fornece o coeficiente de um filtro.
- [OpenStax · College Physics 2e, 20.2](https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits) trata de resistência e queda de tensão.
- [OpenStax · College Physics 2e, 21.2](https://openstax.org/books/college-physics-2e/pages/21-2-electromotive-force-terminal-voltage) aborda resistência interna e tensão nos terminais de uma fonte sob carga.
- [OpenStax · College Physics 2e, 14.6](https://openstax.org/books/college-physics-2e/pages/14-6-convection) descreve transporte de energia por convecção.

As fontes explicam princípios gerais. O aplicativo não reproduz conteúdo de manuais. Para publicar uma especificação por variante, exigir identificação e licença da fonte, edição, página, abrangência por configuração, registro da revisão profissional e data. Manter o campo sem valor enquanto faltar qualquer confirmação.
