# Design System

## Objetivo e alcance

Base visual local do RotaPedido, sem dependência de biblioteca de componentes. Contém tokens, estilos globais mínimos, Button, Field, formulários, alertas, cartões de pedido e indicadores de status. Os componentes usam elementos HTML nativos e CSS Modules.

## Organização

- src/shared/styles/tokens.css: cores semânticas, tipografia, espaçamentos, raios, altura mínima de controles e movimento.
- src/index.css: reset mínimo, foco e preferências do usuário.
- src/shared/ui: componentes reutilizáveis, com CSS Modules.
- src/shared/styles/Screen.module.css: padrões compartilhados das telas de acesso e pedidos.

Títulos e parágrafos não recebem aparência global. Usar CSS Modules para evitar vazamento entre funcionalidades. Priorizar propriedades lógicas (inline/block), unidades relativas, largura fluida e conteúdo que quebra linha. Não usar altura fixa em áreas de texto.

## Regras de uso

- Usar os tokens semânticos; não duplicar valores de cores em componentes.
- Button possui variantes primary, secondary e danger e respeita atributos HTML nativos. O tipo padrão é button, evitando envio acidental de formulários. Usar type=submit explicitamente quando necessário.
- O estado loading exige loadingLabel em TypeScript, desabilita novos cliques e expõe aria-busy. Resultados de criação e atualização são anunciados em uma região de status.
- Texto visível e nomes acessíveis devem explicar a ação. Não usar apenas cor para comunicar status ou erro.
- Componentes interativos devem conservar foco visível e área de interação mínima de 44 pixels nesta base.
- Alterações de movimento devem usar o token --motion-duration, reduzido a zero quando o usuário prefere menos movimento.
- Não remover outline sem fornecer alternativa visível; não criar controles clicáveis com div.
- Não renderizar HTML externo. Os adaptadores HTTP validam usuários e pedidos em execução.
- Manter zoom do navegador habilitado e ordem de leitura coerente com a ordem visual.

## Acessibilidade verificada nesta etapa

Página com header, main e footer, um h1, idioma pt-BR e link para pular ao conteúdo. A abertura do formulário de criação usa botão nativo com aria-expanded e aria-controls. Teclado, foco, contraste automatizado, texto ampliado, movimento reduzido e cores forçadas estão cobertos nos testes de navegador.

As referências são WCAG 2.2, especialmente refluxo, teclado, contraste e foco. A verificação automatizada não substitui avaliação com leitores de tela nem representa certificação de conformidade.

Referências: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) e [Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance).

## Fluxos implementados

Cadastro/login com rótulos e autocomplete; restauração de sessão com recuperação de erro; criação com múltiplos itens, foco inicial e retorno ao botão ao fechar; filtros por cliente/status; cartões com nomes acessíveis e status textual. Entrega e cancelamento preservam o foco no cartão quando seus controles deixam de existir. Os erros preservam os dados dos formulários para nova tentativa.

## Painel e movimento

Resumo com quatro botões de filtro e aria-pressed; a contagem usa os pedidos carregados, sem simular indicadores. Busca tolera acentos e espaços externos. Os cartões mostram ícones Lucide, texto de status e etapas com aria-current. PasswordField permite mostrar/ocultar a senha sem enviar o formulário.

Animações de entrada usam apenas deslocamento, sem transparência para preservar o contraste, e duram 320 ms; respostas de interação usam 160 ms. A preferência de movimento reduzido desativa entradas, transições e deslocamentos no hover. O resumo usa quatro colunas no desktop e duas compactas no celular. Bordas de controles usam token próprio para distinção visual.
