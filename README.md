# Eixo 3D

Aplicativo web progressivo em português para explorar seis conjuntos mecânicos e organizar um relato para a oficina. Esta versão de demonstração usa peças genéricas sem escala e regras locais de triagem. Não há laudo, compatibilidade por chassi, indicação de compra ou autorização para continuar uma viagem.

## Executar

O pacote inclui o projeto e a pasta dist compilada. Para trabalhar com o código, use Node.js 24 e npm.

```sh
npm ci
npm run dev
```

Para testar a experiência instalável, gere a versão de produção e inicie a prévia.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 3000 --strictPort
```

Acesse http://127.0.0.1:3000 no mesmo computador. Para acesso no celular, sirva o conteúdo da pasta dist na raiz de uma origem HTTPS exclusiva. Abrir o arquivo index.html diretamente não carrega os módulos nem o cache offline. Vite preview é apenas um servidor de teste. Em produção, use hospedagem estática com HTTPS e revalidação de sw.js e index.html.

O primeiro acesso depende de conexão. Quando o navegador instalar o service worker, as telas, ilustrações e modelos ficam no cache local enquanto houver espaço e permissão. No Android, abra o menu do navegador e use Instalar aplicativo. No Safari do iPhone, use Compartilhar e Adicionar à Tela de Início. A opção depende do sistema, do navegador e da sessão. O link privado do ambiente de desenvolvimento não é uma publicação em loja.

## Versão de teste

Execute `npm run build:teste` e sirva `dist-teste` na raiz de uma origem HTTPS exclusiva. O aplicativo abre no simulador. A garagem e o histórico usam chaves próprias. A compilação normal continua abrindo no catálogo.

Escolha Perda de força, Partida lenta ou Temperatura alta. Toque em Iniciar simulação. Nos dois primeiros casos, experimente respostas diferentes e abra a peça ilustrativa no resumo. O alerta de temperatura leva diretamente à orientação de segurança. Ao salvar o caso, o histórico e o arquivo exportado identificam a simulação. O contador considera casos distintos salvos, mesmo que o usuário repita um deles.

Para gerar uma cópia independente, execute `npm run build:local` e abra `dist-teste-local/Eixo-3D-Teste.html` em um navegador que execute JavaScript em arquivos locais. Imagens, fontes e modelos estão incluídos. Nesta cópia, os dados duram somente até fechar ou recarregar a aba. Baixe os relatos que quiser guardar. O visualizador de arquivos de alguns celulares não executa aplicativos HTML.

Após compilar a cópia independente, use `npm run test:local` para exercitar o HTML em memória no Chromium offline. O teste usa dimensões de tela de 320 a 1440 pixels e verifica os três casos, os alertas, o download, a seleção de peças, a rotação e a alternativa 2D.

## Roteiro de demonstração

1. Em Catálogo 3D, selecione o marcador 2 do filtro de ar, isole o elemento filtrante e gire a peça. Volte ao conjunto e alterne as duas vistas.
2. Em Garagem, edite um exemplo ou cadastre um caminhão. O cadastro identifica o relato. A geometria ilustrativa permanece a mesma para todos os veículos.
3. Em Diagnóstico, com o veículo parado em local seguro, simule perda de força em subida. Registre uma observação fictícia. Salve, baixe o texto e abra o elemento filtrante a partir do relato.
4. Em Histórico, registre o desfecho, reabra o caso e confira se o texto do motorista foi mantido. A exclusão de um veículo mantém os relatos já salvos.
5. Simule um alerta crítico, como temperatura alta. A tela deve priorizar assistência e não sugerir componentes para troca.

## Dados e limitações

- As informações ficam no armazenamento local do navegador, sem conta, criptografia adicional, sincronização ou servidor de dados. Quem usar o mesmo perfil poderá acessá-las. Use dados fictícios ou desidentificados. Limpar os dados do site apaga garagem e histórico. A exportação depende de ação do usuário.
- Os 12 fluxos consideram as respostas estruturadas, sem analisar o texto livre. O botão de risco interrompe a triagem. Não há monitoramento automático de movimento, telemetria, diagnóstico por IA ou conexão ao caminhão.
- Visão 3D em WebGL 2 com alternativa em imagens locais. Peças, fotografias ilustrativas e posições são recursos de demonstração. As vistas não são uma ordem de desmontagem. Partida e alternador aparecem juntos para comparação.
- Para uso operacional, priorizar licença da documentação e geometria, revisão por profissional habilitado e validação de duas variantes físicas. Manter as referências de compra desativadas enquanto houver dúvida.
- O equipamento e o sistema operacional podem limitar WebGL, instalação e uso offline. O piloto precisa testar celulares reais, consumo de memória e desempenho sob carga.

## Organização

- src/mechanics.ts cria as peças com geometria paramétrica e agrupa malhas por material.
- src/viewer.ts e src/Stage.tsx tratam câmera, seleção, isolamento e posicionamento dos marcadores.
- src/catalog.ts reúne nomes, apelidos, funções e regras. src/pages.tsx implementa diagnóstico, garagem e histórico. src/store.ts guarda dados e monta o relatório.
- scripts/offline.mjs gera o service worker versionado após a compilação. public/pecas contém as ilustrações previamente geradas.

## Verificação

Execute npm test para validar o inventário e as regras. Com a prévia na porta 3000, execute npm run test:ui em um ambiente com Chromium. Os testes usam Playwright e um perfil temporário. A variável CHROMIUM permite informar o caminho do executável e QA_DIR define a pasta de capturas. A rotina testa a seleção por marcador, busca, seis conjuntos, navegação, download, edição de caso, persistência offline, alertas e alternativa 2D. Para reconstruir as miniaturas após alterar uma geometria, execute npm run render antes de npm run build.

As licenças de bibliotecas e fontes distribuídas constam em AVISOS.txt.
