# RotaPedido

Mini rastreador de pedidos de delivery em **Java + Spring Boot e React + TypeScript**.

## Funcionalidades

- Cadastro, login, restauração de sessão e logout.
- Criação de pedidos com cliente, endereço e vários itens.
- Listagem e consulta por ID; busca e filtros na interface.
- Cinco status: RECEBIDO, EM_PREPARO, SAIU_PARA_ENTREGA, ENTREGUE e CANCELADO.
- Validação das transições e proteção contra atualizações concorrentes.
- H2 em arquivo, com esquema versionado pelo Flyway.
- Interface responsiva com Design System local, foco visível, teclado e estados de erro/carregamento/vazio.

## Requisitos

- JDK 21, com JAVA_HOME configurado.
- Node.js 22.12 ou superior na linha 22 e npm.
- Acesso à internet na primeira instalação para baixar dependências.

O Maven Wrapper está incluído. No Linux/macOS, use bash mvnw no lugar de mvnw.cmd.

## Executar — PowerShell

Na raiz do projeto, em um terminal:

```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE = 'local'
$env:DB_PASSWORD = 'substitua-por-uma-senha-local'
.\mvnw.cmd spring-boot:run
```

Em outro terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Abra **http://127.0.0.1:5173** e crie sua conta. Não há usuários ou senhas padrão.

A interface encaminha /api para http://127.0.0.1:8080. Ambos os servidores escutam somente na máquina local. O banco será salvo em backend/data/ e permanece após reiniciar o servidor. Use a mesma senha de banco ao reiniciar. As sessões são mantidas em memória e exigem novo login após reinício.

O Spring não lê arquivos .env automaticamente: configure as variáveis no terminal ou no ambiente de execução.

## Qualidade e testes

A partir da raiz:

```powershell
.\backend\mvnw.cmd -f backend/pom.xml verify
cd frontend
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm run audit
```

Os testes de navegador iniciam uma API isolada na porta 18080 com banco em memória e o preview na porta 4173. O JAR deve ter sido gerado pelo comando Maven anterior. Não usam nem alteram o banco de desenvolvimento. Fecham os servidores ao terminar. Necessitam Java 21 e Chromium instalado pelo Playwright.

A CI executa compilação, lint, formatação, testes Java/React/navegador e auditorias de dependências. Para formatar: npm run format no front-end e mvnw.cmd spotless:apply no back-end.

Auditoria Java, na raiz:

```powershell
.\backend\mvnw.cmd -f backend/pom.xml dependency:list -DincludeScope=runtime -DoutputFile=target/runtime-dependencies.txt
node scripts/audit-maven.mjs backend/target/runtime-dependencies.txt
```

A consulta envia somente nomes e versões públicas ao OSV; não envia código ou dados pessoais.

## Arquitetura e contratos

- [Arquitetura](docs/architecture.md): Clean Architecture por funcionalidade nos dois lados.
- [Autenticação](docs/authentication.md): endpoints, sessão, CSRF e limites.
- [Pedidos](docs/orders.md): payloads, transições e controle de versão.
- [Design System](docs/design-system.md): tokens e componentes.
- [Verificações](docs/quality-review.md): evidências e limites da revisão.

O front-end usa módulos, não microfrontends: uma aplicação e um ciclo de implantação são suficientes para o escopo. Casos de uso e domínio ficam separados de React, HTTP, controllers e JPA. Os dados HTTP são validados em execução, além da tipagem estrita.

## Segurança e limitações

Senhas usam BCrypt; o contexto de sessão guarda somente o ID do usuário. Cookies HttpOnly, SameSite e Secure por padrão; apenas o perfil local permite HTTP. CSRF também protege login/cadastro/logout. Credenciais não são guardadas no localStorage. Dados pessoais e senhas não devem ser registrados em logs.

Todos os usuários autenticados podem consultar e atualizar todos os pedidos: o modelo é de operadores do mesmo delivery. Não há pagamento, geolocalização, recuperação de senha nem atualização em tempo real. Use Atualizar lista para buscar alterações de outros operadores.

O limitador de autenticação é local a uma instância. Para produção, configure HTTPS, limites de requisição e origens/proxy confiáveis; o servidor que entrega os arquivos estáticos deve aplicar a CSP e os demais cabeçalhos definidos no preview. Vite preview é destinado à validação local, não à hospedagem de produção. A revisão não substitui pentest nem testes com leitores de tela e dispositivos físicos.

Dados, ferramentas locais, segredos e relatórios gerados são ignorados pelo Git. O envio ao GitHub será feito somente mediante solicitação.

Prazo do desafio: **21/10/2026 às 23h59 (Brasília)**. A entrega inclui este repositório e o resultado do teste de personalidade.
