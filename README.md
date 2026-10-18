# RotaPedido

Mini rastreador de pedidos de delivery para o desafio técnico com entrega em **21/10/2026 às 23h59 (Brasília)**.

## Estado atual

**Fase 2: autenticação no back-end.** Cadastro, login, consulta da sessão e logout implementados com H2, BCrypt, CSRF e testes. A interface ainda é provisória; a API de pedidos e a integração das telas serão implementadas nas próximas fases.

## Tecnologias

- Java 21, Spring Boot e Maven Wrapper.
- H2 persistido em arquivo (banco relacional similar ao SQLite).
- React, TypeScript estrito e Vite.
- Oxlint, Biome (CSS), Prettier, Vitest, Testing Library e Playwright/axe-core no front-end.
- Flyway para migrações; JUnit e Spring Boot Test no back-end; Spotless para formatação Java e avisos de compilação tratados como falha.

As versões exatas ficam registradas no `backend/pom.xml` e em `frontend/package-lock.json`.

## Requisitos

- JDK 21 e `JAVA_HOME` configurado.
- Node.js 22.12 ou superior na linha 22; npm.

Não é necessário instalar Maven globalmente. Use os wrappers incluídos em `backend` (`mvnw.cmd` no Windows ou `./mvnw` no Linux/macOS).

## Executar localmente (PowerShell)

Em um terminal, a partir da raiz do projeto:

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

Abra `http://127.0.0.1:5173`. O Vite encaminha `/api` para `http://127.0.0.1:8080`, mantendo a mesma origem no navegador durante o desenvolvimento. Os dois servidores escutam apenas na máquina local.

O banco será criado em `backend/data/`, fora do versionamento. O perfil `local` permite cookies em HTTP apenas para desenvolvimento. Fora dele, cookies exigem HTTPS. Variáveis de ambiente devem ser configuradas no terminal ou no ambiente de execução; o Spring não carrega arquivos `.env` automaticamente.

## Verificar qualidade

```powershell
cd frontend
npm run check
npx playwright install chromium
npm run test:e2e
npm run audit
```

```powershell
cd backend
.\mvnw.cmd verify
```

Para formatar: `npm run format` no front-end e `.\mvnw.cmd spotless:apply` no back-end.

A base possui 5 testes de componentes/interação, 6 testes de navegador e 24 testes Java, incluindo autenticação, proteção de rotas, CSRF, cookies reais e cabeçalhos. A CI repetirá essas verificações e auditorias de dependências quando o repositório for publicado. Os pedidos ainda não foram implementados.

As decisões sobre Clean Architecture estão em `docs/architecture.md`. O Design System inicial está em `docs/design-system.md`; evidências, comandos de auditoria e limites da revisão estão em `docs/quality-review.md`.

## Segurança e dados

- Senhas de banco, arquivos de ambiente, chaves e bancos locais são ignorados pelo Git.
- Console H2 desativado, detalhes internos de erro ocultos e sessão com cookie HttpOnly, SameSite e Secure por padrão.
- Não colocar segredos em variáveis `VITE_*`: elas são públicas no navegador.
- Autenticação com sessão no servidor e cookie HttpOnly, hash BCrypt (custo 12), proteção CSRF e logout com invalidação da sessão. Nenhuma credencial de autenticação será armazenada no localStorage.
- Cadastro e login validam as entradas, limitam tentativas e não retornam senhas ou hashes. O contrato e o fluxo CSRF estão em `docs/authentication.md`. As regras de pedidos serão implementadas na próxima fase.
- Dados de clientes (nome e endereço) não devem aparecer em logs. Usar dados fictícios na avaliação.
- A política de conteúdo do front-end está aplicada ao preview. Em produção, o servidor dos arquivos estáticos deve repetir esses cabeçalhos; o Vite preview não deve ser exposto como servidor de produção.
- Dependências de execução Java foram consultadas no OSV, com correções transitivas documentadas no POM. O comando de auditoria está em `docs/quality-review.md`.
- Este esqueleto ainda não está pronto para publicação. A revisão final incluirá configuração de produção e testes dos fluxos protegidos.

## Fases

1. Estrutura e ferramentas de qualidade.
2. Cadastro, login, sessão e testes de segurança.
3. Persistência, API de pedidos, transições de status e testes.
4. Interface de autenticação e pedidos integrada à API.
5. Revisão final e documentação de entrega.

Commits serão feitos ao fim de cada fase somente após solicitação do responsável. O envio ao GitHub também depende de solicitação explícita.
