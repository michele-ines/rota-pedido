# API de pedidos

Todos os endpoints exigem sessão autenticada. Operações POST/PATCH também exigem CSRF, conforme authentication.md. Todos os operadores autenticados compartilham a lista de pedidos; não há isolamento por criador neste desafio.

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | /api/orders | Cria um pedido com status RECEBIDO; retorna 201 e Location |
| GET | /api/orders | Lista todos, dos mais recentes para os mais antigos |
| GET | /api/orders/{id} | Consulta por UUID; 404 se não existir |
| PATCH | /api/orders/{id}/status | Atualiza status com controle de versão |

## Criar

```json
{
  "customer": "Cliente de exemplo",
  "deliveryAddress": "Rua Exemplo, 123, complemento",
  "items": [
    { "description": "Pizza", "quantity": 2 },
    { "description": "Suco", "quantity": 1 }
  ]
}
```

Cliente: 2–100 caracteres; endereço: 5–500; entre 1 e 20 itens; descrição: 1–150; quantidade inteira: 1–99. Espaços externos são removidos. Campos desconhecidos e caracteres de controle são rejeitados.

A resposta inclui id, customer, deliveryAddress, items, status, createdAt, updatedAt e version. Datas são instantes UTC. A versão deve ser lida da resposta, sem assumir que começa em zero.

## Atualizar

```json
{ "status": "EM_PREPARO", "version": 1 }
```

Use a versão retornada na consulta/criação. Se outro operador alterar o pedido, a atualização com versão antiga retorna 409. Recarregue a lista antes de decidir a próxima ação; não sobrescreva automaticamente.

Fluxo: RECEBIDO → EM_PREPARO → SAIU_PARA_ENTREGA → ENTREGUE. CANCELADO é permitido a partir de qualquer estado ativo. ENTREGUE e CANCELADO encerram o fluxo. Não é permitido pular etapas ou reabrir um pedido. Reenviar o status atual é aceito, preservando seu estado.

## Respostas

400: dados, status ou UUID inválidos. 401: sem sessão. 403: CSRF inválido. 404: pedido não encontrado. 409: transição inválida ou conflito de versão.

As migrações Flyway criam pedidos e itens com chave estrangeira, limites e restrição dos status. Atualizações usam bloqueio otimista do JPA. O domínio não depende de Spring/JPA e a API usa DTOs. A listagem é integral conforme o desafio; paginação e consulta incremental seriam evoluções para volumes maiores.
