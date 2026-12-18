# Diário técnico do Eixo 3D Pro

## Base e migração

Revisão de b5a0aa4. O aplicativo usava tuplas, a ordem de 6 conjuntos de 8 peças e posições de respostas para cruzar relato, malha e risco. A geometria procedural, a câmera, as imagens locais, o catálogo, a triagem, as simulações rápidas e o histórico foram mantidos. A camada de dados agora usa IDs permanentes para peças, conjuntos, sintomas e respostas. Os ordinais das imagens e da geometria originais são resolvidos por um mapa congelado na fronteira gráfica. As regras locais de risco independem da interface e de serviços externos.

A primeira execução na mesma origem copia as chaves locais da versão 1 para a 2. Mantém as originais e repete apenas as etapas ausentes em caso de interrupção. Registros órfãos mantêm o texto sem apontar para peça incerta. Cadastros de exemplo e o perfil de teste são classificados como demonstração. Os demais registros são declarações locais, sem verificação. Um perfil de navegador ou domínio diferente não recebe os dados.
