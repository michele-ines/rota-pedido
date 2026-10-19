# Autenticação — contrato e decisões

## Endpoints

| Método | Caminho | Acesso | Resultado |
| --- | --- | --- | --- |
| GET | /api/auth/csrf | Público | Token CSRF e nome do cabeçalho; inicia uma sessão |
| POST | /api/auth/register | Público, com CSRF | 201 com id, name e email |
| POST | /api/auth/login | Público, com CSRF | 200 com usuário e sessão autenticada |
| GET | /api/auth/me | Autenticado | 200 com usuário atual |
| POST | /api/auth/logout | Com CSRF | 204 e sessão invalidada |

Cadastro recebe JSON com name, email e password. Login recebe email e password. Nenhuma resposta contém senha ou hash. O endpoint de cadastro não inicia login automaticamente; a aplicação React chama login em seguida para iniciar a sessão.

## Fluxo do navegador

1. Buscar GET /api/auth/csrf na mesma origem e conservar o cookie de sessão.
2. Guardar headerName e token apenas em memória.
3. Enviar o token nesse cabeçalho ao cadastrar ou entrar.
4. Após login bem-sucedido, buscar um novo token CSRF antes da próxima operação que altera dados.
5. Usar GET /api/auth/me para restaurar a informação de usuário ao recarregar a página.
6. No logout, enviar o token atual. O servidor invalida a sessão e remove o cookie. Para entrar novamente, buscar um novo CSRF.

O identificador da sessão muda no login. O contexto persistido guarda apenas o ID do usuário e não o hash da senha. O token CSRF antigo é invalidado no login e no logout. Não usar localStorage para credenciais.

## Validação

- Nome: entre 2 e 100 caracteres após normalização, sem caracteres de controle.
- E-mail: endereço válido com domínio, até 254 caracteres, normalizado em minúsculas e protegido por restrição única no banco.
- Senha de cadastro: pelo menos 12 caracteres e no máximo 72 bytes em UTF-8, limite do BCrypt. Não há truncamento silencioso.
- Senhas não são normalizadas, removidas de espaços nem registradas em logs.
- Campos desconhecidos e JSON inválido são rejeitados.
- Dados persistidos são criados por migração Flyway e validados pelo Hibernate.

## Falhas

400 para dados inválidos, 401 para credenciais inválidas ou acesso sem sessão, 403 para CSRF ausente ou inválido, 409 para e-mail indisponível e 429 quando o limite de tentativas é excedido.

Senha errada e e-mail inexistente retornam a mesma mensagem. Uma verificação BCrypt também é executada para contas inexistentes. O cadastro pode indicar indisponibilidade do e-mail; uma política que escondesse também esse resultado exigiria outro fluxo, como confirmação por e-mail, fora deste desafio.

Erros de aplicação usam Problem Details e nunca repetem valores sensíveis. As restrições de segurança e erros HTTP de infraestrutura podem retornar respostas vazias ou o corpo padrão seguro do Spring; o cliente deve usar o status como referência.

## Proteções e limites

BCrypt com custo 12, cookies HttpOnly/SameSite=Lax e Secure por padrão, sessão limitada a 30 minutos, CSRF também no cadastro/login/logout e cache desabilitado. O perfil local permite HTTP apenas para desenvolvimento.

Limite por IP: 10 tentativas de login e 5 cadastros por minuto, incluindo solicitações com dados inválidos após a verificação CSRF. Requisições sem CSRF válido não consomem a cota de login de um usuário. A resposta 429 inclui Retry-After de 60 segundos. O limitador não confia em X-Forwarded-For, mantém no máximo 10 mil chaves ativas e é local a uma instância. Para múltiplas instâncias, o controle precisaria ser compartilhado e o proxy explicitamente configurado.

Sessões são mantidas em memória e expiram ao reiniciar o servidor; usuários permanecem no banco em arquivo. Somente os endpoints de autenticação necessários são públicos; outras rotas /api exigem sessão. Os endpoints de pedidos estão implementados e descritos em [pedidos](orders.md).

Referências de implementação: [persistência de autenticação no Spring Security](https://docs.spring.io/spring-security/reference/7.0/servlet/authentication/session-management.html), [CSRF para SPAs](https://docs.spring.io/spring-security/reference/7.0/servlet/exploits/csrf.html) e [logout](https://docs.spring.io/spring-security/reference/7.0/servlet/authentication/logout.html).
