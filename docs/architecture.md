# Arquitetura e decisões

## Escopo implementado

Uma API REST Java e uma aplicação React no mesmo repositório. Autenticação e pedidos estão concluídos. O frontend é uma aplicação modular; microfrontends acrescentariam ciclos de publicação e manutenção desproporcionais às poucas telas e ao tamanho do desafio.

## Backend: Clean Architecture por funcionalidade

As funcionalidades auth e order possuem estas camadas:

- domain: modelos e regras sem dependência de Spring ou JPA.
- application: casos de uso e contratos de persistência.
- infrastructure: adaptadores JPA, configuração de dependências e segurança.
- presentation: controllers, validação dos requests e respostas HTTP.
- shared: configurações comuns de segurança e tratamento de erros.

Apresentação e infraestrutura dependem da aplicação e do domínio. Entidades JPA não são expostas como entidades de domínio. Interfaces representam fronteiras reais, especialmente repositórios; não há uma interface para cada classe.

OrderService coordena criação, listagem, consulta e atualização, com relógio injetado. As transições pertencem ao domínio; os adaptadores de persistência delimitam transações e usam versionamento otimista para detectar concorrência. Flyway mantém as migrações V1 (usuários) e V2 (pedidos/itens); Hibernate valida o esquema. H2 em arquivo mantém os dados localmente. A consulta não usa Open Session in View.

## Frontend: Clean Architecture por funcionalidade

features/auth e features/orders separam:

- domain: modelos, uniões de status e contratos em TypeScript puro, sem React ou fetch.
- application: casos de uso que recebem os contratos de acesso aos dados.
- infrastructure: adaptadores HTTP e validação dos dados externos em execução.
- presentation: telas, componentes, formulários e estados de interface React.

app/services.ts conecta HttpClient, adaptadores e casos de uso. app/App.tsx compõe a navegação entre acesso e painel conforme a sessão. shared concentra componentes reutilizáveis, estilos, o erro de API e a implementação HTTP comum. As camadas internas não importam React nem implementações HTTP.

TypeScript usa strict, noUncheckedIndexedAccess e exactOptionalPropertyTypes. Os modelos usam Readonly e os status são uniões de literais; dados recebidos como unknown são verificados antes do uso. Estado de sessão e props de carregamento usam uniões discriminadas. Não há biblioteca global de estado: o estado local dos componentes atende ao escopo.

## Fluxo entre as camadas

No cadastro, o frontend chama o endpoint de registro e depois faz login explicitamente. O painel obtém a lista autenticada; a busca e os filtros operam sobre essa lista em memória. Criação e atualização passam por casos de uso, adaptadores HTTP, controllers e domínio, chegando ao banco pelos repositórios. Atualizações enviam a versão recebida da API para evitar sobrescrita concorrente.

## Segurança implementada e limites

Sessão no servidor com rotação no login, cookie HttpOnly/SameSite e Secure por padrão, CSRF, BCrypt, validação, limitação de tentativas e erros sem valores sensíveis. Nenhuma credencial é persistida no localStorage. O perfil local permite HTTP; publicação exige HTTPS e revisão da infraestrutura. O cliente não substitui autorização no servidor.

Todos os usuários autenticados são operadores do mesmo delivery e compartilham os pedidos. Não há isolamento multiempresa. Sessões e limitação de tentativas são locais ao processo. A API lista todos os pedidos; paginação, notificações, recuperação de senha e atualização em tempo real ficam fora do escopo.

## Verificação

Os testes cobrem domínio, API autenticada, respostas externas, estados da interface e fluxos reais no navegador. A CI verifica os dois lados em cada push e pull request. Consulte [qualidade](quality-review.md), [frontend](frontend.md) e [backend](backend.md) para ferramentas e evidências.
