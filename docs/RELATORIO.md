# Relatório de implementação · Eixo 3D Pro 2.0 beta 1

O desenvolvimento partiu de `b5a0aa4` em uma árvore separada da branch `main`. A versão de aplicação avaliada é `5407f38` na branch `feature/eixo-pro-v2`. A entrega inclui os pacotes de produção, teste web e teste portátil gerados localmente. Os artefatos compilados e os dados de execução ficam fora do controle de versão. Nenhuma publicação de produção ou em loja integra esta entrega.

## Cobertura

| Área | Comportamento entregue | Limite atual |
| --- | --- | --- |
| Gestão | Indicadores por grupo com abertura dos respectivos prontuários, alertas críticos e atividade recente | Dados de um perfil local, sem gestão multiusuário |
| Garagem | Iveco S-Way, Volvo FH 540, Scania R 450 e cadastros livres. Quilometragem inicial opcional | Nomes de referência, sem identificação por chassi |
| Mapa | Ilustração do S-Way, quatro regiões e foto local com posicionamento de pontos pelo usuário | A porta de entrada para rodas e freios é o checklist de segurança |
| Catálogo | 48 componentes em 6 conjuntos exploráveis, isolamento, busca, rotação e alternativa 2D | Geometria genérica sem tolerâncias, sequência de desmontagem ou compatibilidade garantida |
| Importação | GLB e glTF 2.0 locais com recursos incorporados. Leitura com progresso, validação, carregador sob demanda e controle de câmera | Até 25 MB, WebGL obrigatório para o arquivo importado. Sem streaming por níveis de detalhe ou persistência do arquivo |
| Inspeção | Modelo por veículo, itens críticos protegidos, seis classificações, notas, até cinco fotos por inspeção | Avaliação manual. O relato livre não é classificado automaticamente |
| Prontuário | OS independente ou vinculada, peças, quantidades, custos em centavos, mão de obra, até cinco fotos e exportação textual | Valores em reais. A exportação textual não inclui as fotos |
| Treinamento | Oito hipóteses, curva de evolução, ensaios, consequências, desafio de evidência e três casos guiados | Uma falha injetada por sessão. Índices normalizados sem calibração física específica |
| Diagnóstico assistido | Doze rotas condicionais, histórico de relato e desfecho, regras de risco locais | Nenhum diagnóstico conclusivo, controle eletrônico ou liberação de circulação |
| Idiomas | Navegação, indicadores e formatos locais em português, espanhol e inglês | Conteúdo técnico e parte dos rótulos continuam em português |
| Integrações | Contratos TypeScript para PostgreSQL via serviço, identidade, mídia, sincronização com revisão, análise com consentimento e fontes, telemetria de leitura | Sem implementação remota ou credenciais |

## Resultado dos testes

Ambiente de validação com Node.js 24, TypeScript 5.9, Vite 7 e Chromium via Playwright. Cada execução usa perfis temporários e exemplos sintéticos.

| Verificação | Evidência |
| --- | --- |
| `npm test` | 12 testes aprovados. Geometria finita, IDs, segurança, migração repetível e interrompida, cálculo de custos e oito assinaturas de falha |
| `npm run build`, `build:teste`, `build:local` | Compilação TypeScript e empacotamento das três saídas concluídos |
| `npm run test:pro` | Checklists, fotos, conflito entre abas, OS, custos, tema, idiomas, mapa, desafio, GLB, glTF e recusa de dependência externa |
| `npm run test:ui` | Regressão dos conjuntos, busca, isolamento, triagem, edição de desfecho, garagem e recuperação offline |
| `npm run test:local` | HTML carregado em memória no Chromium desconectado, três casos, relatório baixado, interação por toque e alternativa sem WebGL |

**Cenário de integração** — Um checklist com irregularidade crítica e foto gerou a OS de demonstração. Após interromper a rede e recarregar a PWA, o teste recuperou a OS e sua imagem, registrou o desfecho e confirmou R$ 191,00 no painel. O total contém R$ 120,50 de mão de obra e duas unidades de R$ 35,25. O valor permaneceu fora da frota cadastrada. Uma segunda aba com revisão antiga foi impedida de gravar no diário.

As verificações de dimensões entre 320 e 1.440 pixels usam emulação. Não houve teste em telefone físico, com dados de um caminhão ou em uma instalação remota. Os ensaios de GLB/glTF usam geometria mínima gerada pelo teste. A validação não comprova desempenho de modelos industriais pesados.

## Segurança e continuidade

- A versão 1 permanece disponível nas chaves originais do navegador. A cópia para a versão 2 depende da mesma origem e perfil. Um domínio novo não recebe o histórico automaticamente.
- Registros declarados pelo usuário e exemplos têm identificação de origem. A garagem usa localStorage. As operações de diário usam uma transação IndexedDB com revisão. O diário ainda carrega todas as fotos em memória e deve ser particionado antes de adotar grandes volumes.
- O perfil local é acessível a quem utilizar o navegador. Não registre dados sensíveis. Não há recuperação remota após limpeza do navegador. Na cópia HTML portátil os registros desaparecem ao recarregar ou fechar a aba.
- A interface de análise multimodal produz apenas sugestões e referências. A de telemetria oferece apenas leituras. Não existe implementação conectada ao veículo. As regras de risco são locais e independentes das sugestões.
- O salvamento periódico preexistente aponta para o checkout de `main`. Os commits desta implementação foram enviados explicitamente à branch de desenvolvimento.

## Próximos passos recomendados

1. Testar a instalação, as fotos, o consumo de memória e a recuperação offline em Android e iPhone físicos. Particionar a mídia e implementar cópia de segurança com restauração verificável.
2. Obter documentação e geometria licenciadas por variante. Registrar edição, página, licença e revisão profissional. Priorizar a validação de frenagem pneumática e direção antes de ampliar o conteúdo desses sistemas.
3. Revisar os exercícios com instrutores e mecânicos, testar cenários com mais de uma falha e ruído e só então calibrar modelos com dados autorizados.
4. Completar e revisar as traduções técnicas. Implantar autenticação, isolamento por organização e sincronização com resolução de conflitos antes de habilitar equipes.
5. Validar o processamento consentido de imagens e a procedência das referências. Avaliar telemetria em ambiente de leitura isolado, mantendo a decisão de segurança fora da IA.

Consulte o [diário técnico](EVOLUCAO.md), as [referências mecânicas](MECANICA.md) e o [guia de execução](../README.md).
