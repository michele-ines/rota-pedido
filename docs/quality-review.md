# Qualidade e verificações

Estado revisado em 19/10/2026. Este documento descreve a aplicação implementada, substituindo as anotações das fases iniciais.

## Evidências atuais

| Verificação | Resultado da última validação do código |
| --- | --- |
| Maven verify | 31 testes Java, formatação e compilação aprovados |
| Vitest | 18 testes unitários/de componentes aprovados |
| Playwright | 4 cenários aprovados em Chromium, desktop e celular |
| Oxlint e Biome | Lint TS/JSX e CSS sem erros ou avisos |
| Prettier e Spotless | Formatação aprovada |
| TypeScript e Vite | Tipagem estrita e build aprovados |
| axe-core | Sem violações retornadas nos critérios selecionados das telas testadas |
| npm audit | Nenhum alerta conhecido na última consulta |
| OSV | Nenhum alerta nos 89 pacotes Maven de execução na última consulta |

Esses resultados são evidências da execução correspondente, não garantias permanentes. A revisão documental não executa novamente os testes da aplicação. As quantidades são casos de teste, não uma porcentagem de cobertura.

A execução remota [39293929633](https://github.com/michele-ines/rota-pedido/actions/runs/39293929633), referente ao commit 0ef1c9f, terminou com sucesso. Acesso ao relatório requer permissão no repositório privado.

## Comportamentos cobertos

- Java: cadastro/login, BCrypt, duplicidade, validação, rotação de sessão/CSRF, cookies, logout e limitação de tentativas; criação/listagem/consulta de pedidos, transições, cancelamento, conflito de versão, entrada inválida e proteção das rotas.
- Frontend: sessão, falhas, entrada/saída, contrato de autenticação, props/estados de botão, respostas externas inválidas, contadores/filtros e mostrar/ocultar senha sem enviar o formulário.
- E2E: teclado, responsividade, preferências e fluxos reais contra API isolada. Cadastro, pedidos com múltiplos itens, adição/remoção, entrega, cancelamento, filtros, falha de API, expiração, novo login e logout.
- Acessibilidade: axe-core nas telas de acesso, criação e listagem; foco, atalho ao conteúdo, 320/375/768/1440 pixels, texto a 200% em 320 pixels, movimento reduzido e cores forçadas.

## Correções identificadas na CI

O teste Linux detectou excesso de largura do cabeçalho com texto ampliado. O nome da marca passou a permitir quebra dentro do espaço disponível; a regressão mantém a fonte da plataforma e adiciona uma alternativa, registrando elementos excedentes em caso de falha.

A transparência da animação de entrada também reduzia temporariamente o contraste. A entrada usa agora apenas deslocamento, preservando o contraste desde o primeiro quadro. Os testes foram mantidos e a execução seguinte passou.

## Esteira

.github/workflows/ci.yml executa o job quality no Ubuntu em cada push e pull request: Java 21, Node 22, Maven verify, auditoria Maven/OSV, npm ci, npm run check, npm audit, instalação do Chromium e E2E. Os testes iniciam API isolada em memória e preview local. Falhas preservam relatório HTML e traces por sete dias.

Qualquer etapa que falha reprova o job. Isso não equivale a bloquear merge: a proteção de main não foi habilitada, pois o plano atual do GitHub não permite essa regra neste repositório privado.

## Reprodução

Na raiz, com JAVA_HOME apontando para JDK 21:

~~~powershell
.\backend\mvnw.cmd -B -ntp -f backend/pom.xml verify
.\backend\mvnw.cmd -f backend/pom.xml dependency:list -DincludeScope=runtime -DoutputFile=target/runtime-dependencies.txt
node scripts/audit-maven.mjs backend/target/runtime-dependencies.txt
cd frontend
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm run audit
~~~

## Limites

Emulação mobile usa Chromium, não Safari nem dispositivo físico. Scans consultam vulnerabilidades conhecidas na data da execução. Não houve certificação WCAG, revisão com leitores de tela/usuários reais, pentest ou auditoria de infraestrutura publicada. Sessão/limitação por processo, cadastro aberto, lista integral compartilhada e ausência de recuperação de senha são limites explícitos do desafio.
