# Frontend

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| React 19 e React DOM | Componentes, estado local e renderização |
| TypeScript 6 | Tipagem estrita, modelos imutáveis e uniões de estados |
| Vite 8 | Desenvolvimento, proxy local e build estático |
| HTML semântico e CSS Modules | Formulários, layout responsivo e estilos isolados |
| Lucide React | Ícones com texto acessível nas ações |
| Vitest, Testing Library e user-event | Testes de comportamento dos componentes e casos de uso |
| Playwright e axe-core | Fluxos integrados e acessibilidade automatizada |
| Oxlint, Biome e Prettier | Lint TS/JSX, lint CSS e formatação |

As versões instaladas estão fixadas em frontend/package-lock.json; frontend/package.json declara as faixas aceitas. Node.js 22 é usado na CI. Nenhuma biblioteca de componentes ou de microfrontends é utilizada.

## Funcionalidades e experiência

- Cadastro, login, restauração de sessão, expiração e logout.
- Senha com botão para mostrar/ocultar sem envio acidental do formulário.
- Resumo com total, andamento, entregues e cancelados; cada indicador também filtra a lista carregada.
- Busca por cliente sem distinguir acentos, maiúsculas ou espaços externos, combinada com filtro de status.
- Criação com cliente, endereço e múltiplos itens; adição/remoção de itens e limites coerentes com a API.
- Cartões com status textual, ícones, data, itens, endereço e etapas da entrega; ações disponíveis conforme a transição permitida.
- Feedback de sucesso, vazio, indisponibilidade e carregamento; controle de envios duplicados e preservação dos dados em falhas.

A interface está em português. O CSS usa tokens semânticos, propriedades lógicas e unidades relativas. O resumo tem quatro colunas no desktop e duas compactas no celular. O grid de pedidos adapta a quantidade de cartões à largura disponível.

## Acessibilidade e animações

Labels associados, fieldsets, idioma pt-BR, link para pular ao conteúdo, foco visível e mensagens de status. A criação recebe foco no primeiro campo e devolve ao botão ao fechar. Ao finalizar um pedido, o foco vai para o cartão quando a ação deixa de existir. Status não dependem apenas de cor.

As entradas usam deslocamento suave de 320 ms, sem transparência para manter o contraste durante a animação. Interações usam 160 ms. prefers-reduced-motion desativa movimentos e transições. O cabeçalho permite quebra com texto ampliado; o teste verifica a fonte da plataforma e uma alternativa. Cores forçadas também são verificadas.

## Comunicação e segurança

HttpClient usa a mesma origem em /api, cookie de sessão, cache no-store e timeout de 15 segundos por requisição. Antes de uma operação que altera dados, obtém um token CSRF novo. Respostas externas são validadas pelos adaptadores; falhas usam mensagens seguras e sessão expirada devolve ao acesso. Não há credenciais no localStorage nem renderização de HTML externo.

O proxy Vite é de desenvolvimento. O preview aplica cabeçalhos de segurança para testes, mas não é servidor de produção. A configuração de HTTPS, proxy e cabeçalhos da hospedagem exige revisão antes de publicar.

## Comandos

Na pasta frontend: npm ci, npm run dev, npm run check, npm run test:e2e e npm run audit. check executa lint, formatação, 18 testes unitários/de componentes e build com verificação de tipos. Os quatro cenários E2E precisam do JAR Java previamente compilado e do Chromium do Playwright; o README explica a preparação.

Mais detalhes: [arquitetura](architecture.md), [Design System](design-system.md) e [qualidade](quality-review.md).
