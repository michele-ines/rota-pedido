# Backend

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| Java 21 e Spring Boot 4.0.8 | API e configuração da aplicação |
| Spring Web MVC | Controllers REST e respostas HTTP |
| Spring Security | Sessões, autorização, CSRF, logout e cabeçalhos |
| BCrypt | Hash das senhas com custo 12 |
| Jakarta Bean Validation | Validação dos DTOs de entrada |
| Spring Data JPA e Hibernate | Persistência e controle otimista de versão |
| H2 em arquivo | Banco local persistente, alternativa ao SQLite no desafio |
| Flyway | Migrações versionadas de usuários, pedidos e itens |
| Jackson | Serialização e validação da estrutura JSON |
| Maven Wrapper | Build reproduzível sem Maven global |
| JUnit Jupiter e Spring Boot/Security Test | Testes de domínio, integração e segurança |
| Spotless e Google Java Format | Formatação Java verificada no build |
| OSV via script Node.js | Consulta de vulnerabilidades conhecidas das dependências de execução |

backend/pom.xml define dependências e versões; o parent Spring Boot gerencia as transitivas, com overrides explícitos de Jackson e Tomcat. O compilador verifica avisos com -Xlint:all e failOnWarning. O script OSV consulta somente identificadores e versões públicas.

## Funcionalidades e persistência

Cadastro, login por e-mail/senha, consulta da sessão e logout. Pedidos possuem UUID, cliente, itens com quantidade inteira, endereço, status, datas UTC e versão. A API cria, lista, consulta por ID e altera status. O domínio valida as transições; updates com versão antiga retornam conflito.

Flyway cria usuários na V1 e pedidos/itens na V2. Hibernate usa ddl-auto=validate e open-in-view=false. Usuários e pedidos persistem em arquivo; as sessões ficam em memória e terminam no reinício. Não há exclusão de pedidos nem paginação. Todos os operadores autenticados compartilham a mesma operação.

## Configuração local

| Variável | Comportamento |
| --- | --- |
| JAVA_HOME | Caminho do JDK 21 |
| SPRING_PROFILES_ACTIVE | Usar local para desenvolvimento HTTP |
| DB_PASSWORD | Obrigatória; manter o mesmo valor ao reutilizar o banco |
| DB_URL | Padrão jdbc:h2:file:./data/rota-pedido, relativo à pasta de execução |
| DB_USERNAME | Padrão sa |
| SERVER_ADDRESS | Padrão 127.0.0.1 |
| SERVER_PORT | Padrão 8080 |
| COOKIE_SECURE | Padrão true; perfil local permite HTTP |

Executando de backend, o arquivo de banco fica em backend/data. O Spring não carrega .env automaticamente. Banco, segredos e ferramentas locais são ignorados pelo Git. O console web do H2 fica desativado.

## Segurança e testes

CSRF também protege cadastro/login/logout, o ID da sessão muda no login e as senhas não são retornadas. Validações rejeitam campos desconhecidos, quantidades fracionárias, limites inválidos e caracteres de controle. Há limites por IP para cadastro/login. Detalhes, custos e limitações estão no [contrato de autenticação](authentication.md).

Maven verify executa a formatação, compilação e 31 testes Java, incluindo sessão/cookies/CSRF, validação, conflitos, status e acesso anônimo. O navegador usa uma API isolada em 18080 com H2 em memória, sem alterar dados locais. A CI também audita as dependências via OSV.

Consulte os exemplos de payloads e erros em [pedidos](orders.md) e as instruções de execução no [README](../README.md). A aplicação ainda não foi publicada; infraestrutura de produção e pentest não fazem parte das verificações realizadas.
