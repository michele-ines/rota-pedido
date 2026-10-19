import { useCallback, useEffect, useRef, useState } from 'react'
import type { Orders } from '../application/Orders'
import { Plus, RefreshCw, Search, PackageSearch } from 'lucide-react'
import { OrderSummary } from './OrderSummary'
import { filterOrders, isOrderFilter, type OrderFilter } from './order-view'
import type { Order } from '../domain/order'
import { STATUSES, STATUS_LABELS } from '../domain/order'
import { ApiError } from '../../../shared/application/ApiError'
import { Field } from '../../../shared/ui/Field'
import { Button } from '../../../shared/ui/Button'
import { OrderForm } from './OrderForm'
import { OrderCard } from './OrderCard'
import styles from '../../../shared/styles/Screen.module.css'
export function OrdersScreen({
  orders,
  onSessionExpired,
}: {
  orders: Orders
  onSessionExpired(): void
}) {
  const [data, setData] = useState<readonly Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [creating, setCreating] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<OrderFilter>('')
  const createRef = useRef<HTMLButtonElement>(null)
  const failure = useCallback(
    (cause: unknown) => {
      if (cause instanceof ApiError && cause.status === 401) onSessionExpired()
    },
    [onSessionExpired],
  )
  async function load() {
    setLoading(true)
    setError('')
    try {
      setData(await orders.list())
    } catch (cause) {
      failure(cause)
      setError(
        cause instanceof Error ? cause.message : 'Não foi possível carregar.',
      )
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    let active = true
    orders
      .list()
      .then((list) => {
        if (active) {
          setData(list)
          setLoading(false)
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          failure(cause)
          setError(
            cause instanceof Error
              ? cause.message
              : 'Não foi possível carregar.',
          )
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [orders, failure])
  function close() {
    setCreating(false)
    createRef.current?.focus()
  }
  const visible = filterOrders(data, query, filter)
  return (
    <>
      <div className={styles.toolbar}>
        <div>
          <p className={styles.eyebrow}>PAINEL DE ENTREGAS</p>
          <h1>Pedidos</h1>
          <p className={styles.muted}>
            Acompanhe cada entrega, do recebimento à conclusão.
          </p>
        </div>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => {
              void load()
            }}
          >
            <RefreshCw size={17} aria-hidden="true" /> Atualizar lista
          </Button>
          <Button
            ref={createRef}
            aria-expanded={creating}
            aria-controls="create-order"
            onClick={() => {
              setCreating(true)
              setNotice('')
            }}
          >
            <Plus size={18} aria-hidden="true" /> Novo pedido
          </Button>
        </div>
      </div>
      <OrderSummary
        orders={data}
        filter={filter}
        loading={loading}
        onFilter={(value) => {
          setFilter(value)
          setQuery('')
        }}
      />
      <output className={styles.notice}>{notice}</output>
      <div id="create-order">
        {creating && (
          <OrderForm
            orders={orders}
            onCancel={close}
            onFailure={failure}
            onCreated={(order) => {
              setData((current) => [order, ...current])
              setFilter('')
              setQuery('')
              setNotice('Pedido criado com sucesso.')
              close()
            }}
          />
        )}
      </div>
      <div className={styles.filters}>
        <Field
          label="Buscar cliente"
          placeholder="Nome do cliente…"
          leading={<Search size={18} />}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className={styles['select-field']}>
          <label htmlFor="filter-status">Filtrar por status</label>
          <select
            id="filter-status"
            value={filter}
            onChange={(event) =>
              setFilter(
                isOrderFilter(event.target.value) ? event.target.value : '',
              )
            }
          >
            <option value="">Todos os status</option>
            <option value="active">Em andamento</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>
      {loading && <output>Carregando pedidos…</output>}
      {error && (
        <div className={styles.error} role="alert">
          {error} Use “Atualizar lista” para tentar novamente.
        </div>
      )}
      {!loading && !error && (
        <p className={styles.muted}>
          {visible.length}{' '}
          {visible.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'}
        </p>
      )}
      {!loading && !error && visible.length === 0 && (
        <section className={styles.empty}>
          <PackageSearch size={36} aria-hidden="true" />
          <h2>
            {data.length === 0
              ? 'Tudo pronto para o primeiro pedido'
              : 'Nenhum pedido com esses filtros'}
          </h2>
          <p className={styles.muted}>
            {data.length === 0
              ? 'Use “Novo pedido” para cadastrar sua primeira entrega.'
              : 'Tente outro cliente ou selecione todos os status.'}
          </p>
          {data.length > 0 && (
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('')
                setFilter('')
              }}
            >
              Limpar filtros
            </Button>
          )}
        </section>
      )}
      <div className={styles.grid} aria-busy={loading}>
        {visible.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            orders={orders}
            onFailure={failure}
            onUpdated={(updated) => {
              setData((current) =>
                current.map((entry) =>
                  entry.id === updated.id ? updated : entry,
                ),
              )
              setNotice(
                'Status do pedido de ' +
                  updated.customer +
                  ' atualizado para ' +
                  STATUS_LABELS[updated.status] +
                  '.',
              )
            }}
          />
        ))}
      </div>
    </>
  )
}
