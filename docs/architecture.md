# Arquitetura e decisões

## Escopo

Uma API e uma aplicação React no mesmo repositório. Não usaremos microfrontends: há poucas telas, uma equipe e um ciclo de publicação. Aplicações independentes acrescentariam manutenção sem benefício proporcional.

## Back-end: Clean Architecture por funcionalidade

Cada funcionalidade (auth e order) terá camadas conforme necessário:

- domain: modelos e regras sem dependência de Spring ou JPA.
- application: casos de uso e contratos de persistência.
- infrastructure: adaptadores de banco, JPA e segurança.
- presentation: controllers, requests e responses.
- shared: apenas configuração e tratamento comum de erros.

As dependências apontam para dentro: apresentação e infraestrutura usam aplicação, que usa domínio. Entidades JPA e detalhes HTTP não serão expostos como modelos de domínio. Interfaces serão criadas para fronteiras reais, especialmente persistência, sem uma interface para cada classe.

As pastas serão criadas com suas implementações. Transições de status pertencem ao domínio; transações delimitam casos de uso. Migrações versionadas definirão o esquema, com ddl-auto=validate fora dos testes.

## Front-end: Clean Architecture por funcionalidade

Cada módulo (features/auth e features/orders) separará:

- domain: modelos, tipos e regras em TypeScript puro, sem React ou fetch.
- application: casos de uso e contratos de acesso à API.
- infrastructure: adaptadores HTTP e validação dos dados recebidos.
- presentation: componentes, formulários e hooks React.

A pasta app contém a composição e a inicialização da aplicação. Dependências concretas serão conectadas nessa borda; casos de uso receberão os contratos de que precisam. shared conterá apenas elementos compartilhados. As camadas internas não importam React nem implementações HTTP. O servidor sempre verifica autorização.

As camadas serão criadas junto com o código real das próximas fases, evitando pastas e abstrações sem uso. O front-end continuará sendo uma única aplicação com módulos independentes por funcionalidade.

TypeScript com strict, noUncheckedIndexedAccess e exactOptionalPropertyTypes. Status serão uniões de literais. Tipos TypeScript não validam respostas externas em execução: os dados precisam de validação na fronteira HTTP.

## Segurança planejada

Sessão no servidor e cookie HttpOnly, proteção CSRF, hash BCrypt, validação de entrada, limites de tamanho e erros sem detalhes internos. Nenhum token no localStorage. Cookies Secure por padrão, com perfil local explícito para desenvolvimento em HTTP. Produção exige HTTPS e configuração do proxy e das origens permitidas.

A listagem e consulta serão acessíveis aos usuários autenticados, conforme o requisito de listar todos os pedidos. Dados pessoais não serão registrados em logs.

## Verificação por fase

Fase 1 verifica inicialização, compilação, lint e formatação. Testes de comportamento acompanharão os casos de uso: autenticação, proteção das rotas, criação e consulta, transições de status e tratamento de falhas. O esqueleto não representa uma revisão de segurança concluída.
