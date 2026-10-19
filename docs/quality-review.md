# Revisão da base — fase 1

Data: 16/10/2026. Esta revisão se limita ao código existente antes do primeiro commit.

## Ajustes realizados

- CSS global restrito ao reset, tokens e acessibilidade; estilos de componentes isolados por CSS Modules.
- Design System inicial documentado, com cores semânticas, escala de espaçamento, tipografia, estados do botão e preferência de movimento.
- HTML semântico, idioma, título, descrição e link para pular ao conteúdo.
- Layout fluido com quebra de texto e controles acessíveis pelo teclado.
- TypeScript estrito, sem any explícito nem asserções de não nulidade. Props do botão usam união discriminada: loading exige um rótulo.
- Lint de TS/JSX com regras de acessibilidade e proibição de HTML arbitrário; análise de CSS com Biome; formatação com Prettier e Spotless.
- API com política explícita de negar todas as rotas nesta fase, sem login padrão ou senha gerada automaticamente.
- CSRF mantido, respostas sem redirecionamento a formulário de login, proteção contra enquadramento, CSP, nosniff, política de referência e permissões de navegador.
- Cookies HttpOnly, Secure e SameSite por padrão, com sessão transportada apenas por cookie. Exceção local de Secure continua restrita ao perfil de desenvolvimento.
- Console H2 desativado, detalhes de erro ocultos e banco/segredos/relatórios locais ignorados pelo Git.
- Políticas de conteúdo para preview do front-end. Em produção, o servidor que entregar os arquivos deve configurar os mesmos cabeçalhos; Vite preview não é servidor de produção.
- Dependências transitivas do Java corrigidas: Jackson BOM 3.1.7 e Tomcat 11.0.27, devido aos alertas identificados na consulta OSV.

## Verificações

| Verificação | Resultado |
| --- | --- |
| Lint TS/JSX e CSS | Sem erros ou avisos |
| Formatação | Aprovada |
| TypeScript e build Vite | Aprovados |
| Vitest | 5 testes aprovados |
| Maven verify | 11 testes aprovados e build aprovado |
| Playwright | 6 testes aprovados, em perfis desktop e celular |
| axe-core | Nenhuma violação nos critérios automatizados selecionados da página expandida |
| Refluxo | Sem rolagem horizontal em 320, 375, 768 e 1440 pixels; texto ampliado em 200% a 320 pixels |
| Teclado | Atalho ao conteúdo, foco e expansão com Enter/Espaço |
| Preferências | Movimento reduzido e cores forçadas verificados no Chromium |
| npm audit | Nenhum alerta conhecido no conjunto instalado |
| OSV | Nenhum alerta retornado para os 84 pacotes Maven de execução após atualização |

Os perfis desktop e celular usam Chromium; a emulação de celular não equivale a um teste em Safari/iOS físico. Também foram inspecionadas capturas da página em desktop e celular. Os relatórios de navegador e capturas são locais e ignorados pelo Git.

## Limites e próximos critérios

Não há cadastro, login nem pedidos implementados. Portanto, validação desses contratos, hash de senha, sessão após login, expiração, logout, limitação de tentativas, validação de respostas externas, transações e autorização dos casos de uso serão verificadas nas fases correspondentes.

A página atual é provisória. O Design System será ampliado com componentes reais. Ainda não houve avaliação com leitores de tela ou usuários reais, teste em navegadores adicionais, auditoria de infraestrutura de produção ou pentest. Os scans de dependências verificam alertas conhecidos na data da consulta e não garantem ausência de vulnerabilidades.

## Reproduzir

Front-end:

```powershell
cd frontend
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm run audit
```

Back-end e dependências Maven, a partir da raiz:

```powershell
.\backend\mvnw.cmd -f backend/pom.xml verify
.\backend\mvnw.cmd -f backend/pom.xml dependency:list -DincludeScope=runtime -DoutputFile=target/runtime-dependencies.txt
node scripts/audit-maven.mjs backend/target/runtime-dependencies.txt
```

Java 21 e Node.js 22 são necessários. A consulta OSV envia somente nomes e versões públicas das dependências. Uma falha de rede impede concluir a auditoria; não equivale a resultado limpo.


## Fase 2 — autenticação (18/10/2026)

Cadastro, login, consulta da sessão e logout implementados. Os 24 testes Java passaram, incluindo fluxo completo por HTTP real, rotação de sessão e CSRF, cookies, rejeição de acesso anônimo, hash BCrypt, duplicidade de e-mail, validação e limitação de tentativas. Não foi necessário alterar a interface nesta fase; seus testes anteriores permanecem referentes à tela provisória.

Flyway passou a gerenciar o esquema, com validação do Hibernate também nos testes. A nova dependência indireta de Jackson 2 foi atualizada para o BOM 2.21.8. A consulta OSV dos 89 pacotes Maven de execução não retornou alertas conhecidos após a atualização. Jackson 3 e Tomcat permanecem nas versões verificadas anteriormente.

O fluxo de sessão foi validado também por um cliente HTTP contra o servidor real: cadastro, login, leitura de usuário, rejeição de CSRF antigo, logout e bloqueio do cookie antigo. As limitações do limitador e o contrato estão em authentication.md. As telas de acesso e os pedidos ainda não estão implementados.


## Conclusão das fases 3 e 4 — 18/10/2026

API de pedidos e interface integrada concluídas. A revisão final passou em:

- 31 testes Java: autenticação, criação/consulta/listagem, matriz de transições, cancelamento, versão desatualizada, validação e proteção de rotas/CSRF.
- 14 testes React/TypeScript: sessão, entrada/saída, indisponibilidade, contrato de cadastro/login, estados de botão e rejeição de respostas externas malformadas.
- 4 testes Playwright em Chromium desktop e celular, cada cenário cobrindo várias etapas reais contra uma API isolada: cadastro, pedidos com múltiplos itens, remoção/adição de itens, entrega, cancelamento, filtros, falha da API, sessão expirada e logout.
- axe-core nas telas de acesso, criação e listagem, sem violações retornadas nos critérios selecionados.
- Refluxo da tela de acesso entre 320 e 1440 pixels e com texto a 200%; capturas de acesso e pedidos inspecionadas em computador e celular.
- Lint TS/JSX/CSS, formatação e compilação aprovados. Quantidades fracionárias são rejeitadas no servidor, evitando truncamento silencioso.
- npm audit sem alertas conhecidos; OSV sem alertas nos 89 pacotes Maven de execução.
- Segredos, bancos e artefatos de teste permanecem ignorados pelo Git. A revisão não inclui publicação, infraestrutura de produção, pentest ou certificação WCAG.

A CI agora testa os dois lados no mesmo job e inicia uma API de testes em memória para o navegador. Os limites descritos anteriormente continuam válidos; atualização em tempo real, paginação, recuperação de senha e multiempresa não fazem parte do desafio.
