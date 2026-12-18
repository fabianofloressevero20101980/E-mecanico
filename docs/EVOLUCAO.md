# Diário técnico do Eixo 3D Pro

## Base e migração

Revisão de b5a0aa4. O aplicativo usava tuplas, a ordem de 6 conjuntos de 8 peças e posições de respostas para cruzar relato, malha e risco. A geometria procedural, a câmera, as imagens locais, o catálogo, a triagem, as simulações rápidas e o histórico foram mantidos. A camada de dados agora usa IDs permanentes para peças, conjuntos, sintomas e respostas. Os ordinais das imagens e da geometria originais são resolvidos por um mapa congelado na fronteira gráfica. As regras locais de risco independem da interface e de serviços externos.

A primeira execução na mesma origem copia as chaves locais da versão 1 para a 2. Mantém as originais e repete apenas as etapas ausentes em caso de interrupção. Registros órfãos mantêm o texto sem apontar para peça incerta. Cadastros de exemplo e o perfil de teste são classificados como demonstração. Os demais registros são declarações locais, sem verificação. Um perfil de navegador ou domínio diferente não recebe os dados.

## Oficina e integrações

O diário IndexedDB salva ordens, inspeções e imagens recodificadas em uma transação com controle de revisão. O armazenamento de uma versão de teste é independente. Os dados ficam no navegador. A cópia HTML mantém o diário em memória. Em caso de conflito, outra aba deve ser recarregada. A camada de domínio bloqueia regressão do hodômetro, referências cruzadas e encerramento sem desfecho. A classificação mínima de irregularidades em itens críticos é crítica. A interface futura em platform/ports.ts descreve persistência, identidade por organização, anexos, sincronização com conflitos, sugestões com consentimento e fontes, telemetria exclusivamente para leitura. Nenhum desses serviços foi conectado.

## Bancada

O motor em simulation/engine.ts funciona fora do React, sem relógio, rede ou acesso ao veículo. Oito hipóteses podem ser comparadas com uma referência sem falha. As grandezas são índices sem unidade entre zero e um. Os coeficientes e limites são escolhas pedagógicas. A perda no filtro cresce com o quadrado da demanda e a fuga altera a retenção. O sinal pode divergir da pressão calculada. O modelo elétrico separa perda na fonte e no retorno. A dissipação térmica depende da circulação, da abertura e da ventilação. Cada avanço integra um passo explícito com saturação. O bloqueio persiste até reiniciar a experiência. Não há correspondência com tempo físico, uma curva real ou um limite operacional.
