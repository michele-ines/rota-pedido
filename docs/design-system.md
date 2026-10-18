# Design System inicial

## Objetivo e alcance

Base visual local do RotaPedido, sem dependência de biblioteca de componentes. Nesta fase contém tokens, estilos globais mínimos e Button. Formulários, alertas de erro, cards de pedido e indicadores de status serão adicionados com os fluxos reais; não são considerados prontos.

## Organização

- src/shared/styles/tokens.css: cores semânticas, tipografia, espaçamentos, raios, altura mínima de controles e movimento.
- src/index.css: reset mínimo, foco e preferências do usuário.
- src/shared/ui: componentes reutilizáveis, com CSS Modules.
- src/app/App.module.css: estilos exclusivos da página provisória.

Títulos e parágrafos não recebem aparência global. Usar CSS Modules para evitar vazamento entre funcionalidades. Priorizar propriedades lógicas (inline/block), unidades relativas, largura fluida e conteúdo que quebra linha. Não usar altura fixa em áreas de texto.

## Regras de uso

- Usar os tokens semânticos; não duplicar valores de cores em componentes.
- Button possui variantes primary e secondary e respeita atributos HTML nativos. O tipo padrão é button, evitando envio acidental de formulários. Usar type=submit explicitamente quando necessário.
- O estado loading exige loadingLabel em TypeScript, desabilita novos cliques e expõe aria-busy. Os formulários deverão anunciar o resultado em uma região de status própria.
- Texto visível e nomes acessíveis devem explicar a ação. Não usar apenas cor para comunicar status ou erro.
- Componentes interativos devem conservar foco visível e área de interação mínima de 44 pixels nesta base.
- Alterações de movimento devem usar o token --motion-duration, reduzido a zero quando o usuário prefere menos movimento.
- Não remover outline sem fornecer alternativa visível; não criar controles clicáveis com div.
- Não renderizar HTML externo. As próximas fronteiras de API precisam validar dados em execução.
- Manter zoom do navegador habilitado e ordem de leitura coerente com a ordem visual.

## Acessibilidade verificada nesta etapa

Página com header, main e footer, um h1, idioma pt-BR e link para pular ao conteúdo. A expansão das próximas etapas usa botão nativo com aria-expanded e aria-controls. Teclado, foco, contraste automatizado, texto ampliado, movimento reduzido e cores forçadas estão cobertos nos testes de navegador.

As referências são WCAG 2.2, especialmente refluxo, teclado, contraste e foco. A verificação automatizada não substitui avaliação com leitores de tela nem representa certificação de conformidade.

Referências: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) e [Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance).
