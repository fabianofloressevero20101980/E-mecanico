# Diário técnico do Eixo 3D Pro

## Base e migração

Revisão de b5a0aa4. O aplicativo usava tuplas, a ordem de 6 conjuntos de 8 peças e posições de respostas para cruzar relato, malha e risco. A geometria procedural, a câmera, as imagens locais, o catálogo, a triagem, as simulações rápidas e o histórico foram mantidos. A camada de dados agora usa IDs permanentes para peças, conjuntos, sintomas e respostas. Os ordinais das imagens e da geometria originais são resolvidos por um mapa congelado na fronteira gráfica. As regras locais de risco independem da interface e de serviços externos.

A primeira execução na mesma origem copia as chaves locais da versão 1 para a 2. Mantém as originais e repete apenas as etapas ausentes em caso de interrupção. Registros órfãos mantêm o texto sem apontar para peça incerta. Cadastros de exemplo e o perfil de teste são classificados como demonstração. Os demais registros são declarações locais, sem verificação. Um perfil de navegador ou domínio diferente não recebe os dados.

## Oficina e integrações

O diário IndexedDB salva ordens, inspeções e imagens recodificadas em uma transação com controle de revisão. O armazenamento de uma versão de teste é independente. Os dados ficam no navegador. A cópia HTML mantém o diário em memória. Em caso de conflito, outra aba deve ser recarregada. A camada de domínio bloqueia regressão do hodômetro, referências cruzadas e encerramento sem desfecho. A classificação mínima de irregularidades em itens críticos é crítica. A interface futura em platform/ports.ts descreve persistência, identidade por organização, anexos, sincronização com conflitos, sugestões com consentimento e fontes, telemetria exclusivamente para leitura. Nenhum desses serviços foi conectado.

## Bancada

O motor em simulation/engine.ts funciona fora do React, sem relógio, rede ou acesso ao veículo. Oito hipóteses podem ser comparadas com uma referência sem falha. As grandezas são índices sem unidade entre zero e um. Os coeficientes e limites são escolhas pedagógicas. A perda no filtro cresce com o quadrado da demanda e a fuga altera a retenção. O sinal pode divergir da pressão calculada. O modelo elétrico separa perda na fonte e no retorno. A dissipação térmica depende da circulação, da abertura e da ventilação. Cada avanço integra um passo explícito com saturação. O bloqueio persiste até reiniciar a experiência. Não há correspondência com tempo físico, uma curva real ou um limite operacional.

## Interface integrada

O painel inicial soma veículos, ordens abertas, inspeções com pendências e custos das ordens encerradas por grupo. A navegação tem barra lateral em telas amplas e barra inferior no celular. A garagem cadastra veículos por modelo e preserva os exemplos da versão anterior. O exemplo inicial é o Iveco S-Way, sem configuração presumida de motor, ano ou eixos. A imagem de abertura foi gerada para uso ilustrativo neste projeto. O usuário pode anexar sua própria foto e posicionar as regiões. O checklist guarda o modelo por veículo e permite gerar uma OS vinculada. O prontuário mostra a sequência de registros, as evidências fotográficas e o custo detalhado. Há exportação textual de relatos e ordens.

O visualizador carrega sob demanda um arquivo local GLB ou glTF 2.0 com dados incorporados. Exibe progresso de leitura, valida o formato e bloqueia referências externas antes de montar a cena. O tema e o idioma ficam no perfil do navegador. As chaves de navegação, indicadores e formatação estão preparadas em três idiomas. O conteúdo técnico e parte dos formulários permanecem em português.

O pacote portátil incorpora a ilustração e os recursos de visualização. A publicação PWA usa um manifesto e o cache versionado pelo conteúdo. Os cenários de interface foram adaptados ao painel inicial e ampliados para testar os fluxos de oficina.

## Revisão de integridade

Os exercícios e as respostas usam IDs também durante a navegação. O contador considera só exercícios guiados. Uma sessão guiada iniciada da frota cadastrada usa um exemplo, evitando copiar o identificador do caminhão para o novo relato de treinamento. Abrir um indicador mostra quais veículos contribuíram para aquele total. Um aviso crítico identifica o cadastro afetado. O mapa deixa explícito quando usa o S-Way como referência genérica para outro modelo.

O formulário aguarda o processamento das fotos e recupera itens padrão removidos sem apagar respostas. Uma OS antiga mantém sua quilometragem ao receber uma correção de texto. O domínio impede edição de ordem encerrada, duplicação de vínculo e nova quilometragem regressiva. Os testes verificam esses casos e a correspondência dos IDs de respostas dos exercícios. O aviso offline aparece antes do conteúdo e o seletor de vista recebeu contraste próprio.

## Treinamento de diagnóstico diferencial

Na bancada, o desafio esconde uma falha e exige duas medições distintas, uma hipótese e a escolha da evidência. Na admissão, o aluno compara perda no filtro, retenção do ar e desvio do sinal. Na partida, compara queda na fonte e no retorno. No circuito térmico, compara ventilação, circulação e abertura da válvula. Cada ensaio do desafio parte da mesma condição e varia a demanda ou o fluxo de ar frontal. A correção explica a diferença e abre a peça correspondente no modelo 3D. A bancada livre acumula efeitos ao avançar. A referência elétrica começa com reserva cheia. O exercício injeta uma falha por vez, sem ruído e sem combinações de defeitos.

O texto “Como interpretar os índices” explica as premissas localmente e aponta para fontes de física geral. O código de treinamento não importa persistência. Os testes cobrem as oito assinaturas, evidência insuficiente, hipótese alternativa, retomada de migração interrompida e os dois formatos de modelo.

## Entrega da beta

A documentação de uso passa a descrever o painel como entrada das três versões. O relatório separa a cobertura de cada módulo, a evidência de testes, as limitações e os próximos passos. A nota de mecânica associa cada hipótese ao ensaio correspondente e lista as fontes públicas consultadas. Os arquivos das fontes externas, fotos de usuários, capturas de teste e builds não integram a branch.
