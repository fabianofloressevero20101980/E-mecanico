# Eixo 3D Pro 2.0 · Beta

Plataforma web para treinamento mecânico e registro local de manutenção de caminhões. A primeira tela é o painel da frota. A instalação nova abre com o **Iveco S-Way em demonstração**. O catálogo reúne 48 peças ilustrativas, 6 conjuntos e 12 fluxos de triagem por respostas estruturadas.

**Segurança** — Use o aplicativo apenas com o veículo parado em lugar seguro. Alertas de risco interrompem a triagem. Um relatório ou uma ordem encerrada não autoriza a circulação. Nenhuma função comanda o veículo. As referências de física e a identificação comercial do modelo estão em [Fundamentos e limites](docs/MECANICA.md).

## Como experimentar

1. No painel, selecione a frente do caminhão e toque em **Simular**. A bancada abre o circuito de arrefecimento. Varie o fluxo frontal, avance cinco passos e compare as leituras de ventilação, bomba e válvula.
2. Em **Desafio de diagnóstico**, execute dois ou mais ensaios, selecione a hipótese e a evidência principal. A correção mostra a relação entre o resultado e a peça em 3D. No celular, o menu **Mais** também dá acesso à bancada e aos três casos guiados.
3. No **Catálogo 3D**, alterne as vistas montada e explodida, isole uma peça e abra um sintoma. Em **Histórico**, registre o desfecho ou baixe o relato. A triagem não interpreta o texto livre.
4. Na **Garagem**, adicione um veículo e escolha o perfil. Exemplos e veículos cadastrados têm indicadores separados. Use apenas informações de teste ou desidentificadas. Você pode importar uma foto autorizada e marcar as regiões mecânicas.
5. Em **Checklist**, personalize o modelo, indique a quilometragem e classifique cada observação. Descreva as irregularidades e anexe imagens. Em **Prontuário**, abra a inspeção, gere uma OS, registre peças e mão de obra e encerre com um desfecho. O painel soma custos de ordens encerradas em reais.
6. Em **Modelos 3D**, abra um arquivo GLB ou glTF 2.0 confiável, autocontido, de até 25 MB. O visor é temporário e local. O carregamento mostra progresso da leitura e prepara a cena sob demanda. A cena aparece depois da análise integral do arquivo.

## Desenvolvimento

Use Node.js 24 e npm. O desenvolvimento ocorre em `feature/eixo-pro-v2`.

```sh
npm ci
npm run dev
```

Para testar a instalação da versão normal, gere o pacote e inicie a prévia local.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 3000 --strictPort
```

Acesse http://127.0.0.1:3000 no mesmo computador. Para uso no celular, sirva o conteúdo na raiz de uma origem HTTPS exclusiva, com revalidação de `index.html` e `sw.js`. Vite preview serve apenas para testes. Para acesso privado, use um provedor com controle de acesso. Não há autenticação própria nesta beta. A hospedagem do código no GitHub não instala o aplicativo.

| Comando | Resultado | Dados |
| --- | --- | --- |
| `npm run build` | `dist/` | Frota e demonstração separadas por origem do registro |
| `npm run build:teste` | `dist-teste/` | Todos os cadastros são de demonstração em armazenamento separado |
| `npm run build:local` | `dist-teste-local/Eixo-3D-Teste.html` | Cópia portátil em memória quando aberta como arquivo local |

Na versão web, aguarde a primeira carga online e a instalação do service worker antes de desconectar. A disponibilidade offline depende da quota do navegador. Use **Instalar aplicativo** no Android ou **Compartilhar → Adicionar à Tela de Início** no Safari do iPhone quando disponível. Para testar sem servidor, abra o HTML portátil em um navegador que execute JavaScript em arquivos locais. Alguns visualizadores móveis bloqueiam esse recurso. Fechar ou recarregar a cópia portátil descarta a sessão. Exporte os relatos e as ordens desejados antes de sair.

## Validação reproduzível

Execute os builds normal e portátil antes das suítes de navegador. As compilações executam TypeScript sem emissão. Os testes usam Playwright, Chromium instalado e perfis temporários. Configure `CHROMIUM` se o executável estiver fora de `/usr/bin/chromium`. Os testes web iniciam e encerram prévias próprias em loopback nas portas 3491 e 3492. `QA_DIR` altera o destino de capturas web.

```sh
npm test
npm run build
npm run build:teste
npm run build:local
npm run test:pro
npm run test:ui
npm run test:local
```

- **Domínio e integração** cobrem geometria, IDs, migração interrompida, risco, inspeções, ordens, custos, evolução de falhas e desafios.
- **Pro** cobre painel, idiomas, temas, conflito de edição em duas abas, checklist, fotos, OS, cache offline, importação dos dois formatos, recursos externos e desafio.
- **Interface original** cobre os seis conjuntos, busca, câmera, seleção de peças, garagem, histórico, triagem e alternativa 2D.
- **Portátil** executa o HTML em memória no Chromium desconectado com interação por toque. Verifica os três casos, a exportação e a ausência de requisições HTTP. O teste não atesta compatibilidade com gerenciadores de arquivos de celulares.

## Código e dados

| Módulo | Responsabilidade |
| --- | --- |
| `src/domain` | Identidade de veículos, tabela congelada da versão 1, migração, rotas, regras de risco e integridade do prontuário |
| `src/catalog.ts`, `mechanics.ts`, `viewer.ts`, `Stage.tsx` | Catálogo, geometria procedural, câmera, seleção e alternativa em imagens locais |
| `src/models` | Leitura sob demanda, validação de origem dos recursos e exibição de arquivos GLB/glTF |
| `src/simulation` | Motor puro, exercícios, bancada e fundamentos de física |
| `src/fleet` | Painel, fotos marcadas, inspeções, custos, OS e prontuário |
| `src/ui` | Navegação responsiva, tema e idioma |
| `src/platform` | IndexedDB, preparação de imagens e interfaces para serviços futuros |
| `src/main.tsx`, `pages.tsx`, `Trial.tsx`, `store.ts` | Composição, garagem, fluxos guiados, histórico e preferências |

O primeiro acesso na mesma origem e perfil copia registros v1 para chaves v2 sem excluir os originais. A garagem, preferências e relatos usam localStorage. Inspeções, modelos de checklist, fotos e ordens usam IndexedDB com validação da revisão antes de gravar. A proteção contra conflito entre abas se limita ao diário IndexedDB. Todos os dados são locais. Não há conta, criptografia adicional, cópia de segurança automática ou sincronização remota. Limpar os dados do site pode apagar registros. Outros usuários do mesmo perfil podem vê-los. Evite imagens que mostrem rostos, placas e documentos.

O script `scripts/offline.mjs` prepara o cache versionado. Para reconstruir as miniaturas após uma alteração geométrica, use `npm run render` antes do build. Licenças de bibliotecas e fontes estão em [AVISOS.txt](AVISOS.txt). Consulte o [diário de alterações](docs/EVOLUCAO.md) e o [relatório da implementação](docs/RELATORIO.md).
