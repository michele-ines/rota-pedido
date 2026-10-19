import { MapPin, CalendarDays, ArrowRight, CheckCheck } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { OrderProgress } from './OrderProgress'
import { useEffect, useRef, useState } from 'react'
import type { Order, OrderStatus } from '../domain/order'
import { isOrderStatus, NEXT_STATUSES, STATUS_LABELS } from '../domain/order'
import type { Orders } from '../application/Orders'
import { Button } from '../../../shared/ui/Button'
import styles from '../../../shared/styles/Screen.module.css'
export function OrderCard({
  order,
  orders,
  onUpdated,
  onFailure,
}: {
  order: Order
  orders: Orders
  onUpdated(order: Order): void
  onFailure(error: unknown): void
}) {
  const cardRef = useRef<HTMLElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  const choices = NEXT_STATUSES[order.status]
  const [next, setNext] = useState<OrderStatus | ''>(choices[0] ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const target = choices.includes(next || order.status)
    ? next
    : (choices[0] ?? '')
  useEffect(() => {
    if (busy || !restoreFocus.current) return
    restoreFocus.current = false
    if (
      document.activeElement === document.body ||
      cardRef.current?.contains(document.activeElement)
    ) {
      const targetElement = NEXT_STATUSES[order.status].length
        ? actionRef.current
        : cardRef.current
      targetElement?.focus()
    }
  }, [busy, order.status])
  async function update() {
    if (!target) return
    restoreFocus.current = true
    setBusy(true)
    setError('')
    try {
      const updated = await orders.update(order.id, target, order.version)
      onUpdated(updated)
    } catch (failure) {
      onFailure(failure)
      setError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível atualizar.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <article
      ref={cardRef}
      tabIndex={-1}
      className={styles['order-card']}
      aria-label={'Pedido de ' + order.customer}
    >
      <div className={styles['card-heading']}>
        <span className={styles['order-id']}>#{order.id.slice(0, 8)}</span>
        <StatusBadge status={order.status} />
      </div>
      <h2>{order.customer}</h2>
      <p className={styles.date}>
        <CalendarDays size={14} aria-hidden="true" />
        <time dateTime={order.createdAt}>
          {new Intl.DateTimeFormat('pt-BR', {
            dateStyle: 'short',
            timeStyle: 'short',
          }).format(new Date(order.createdAt))}
        </time>
      </p>
      <OrderProgress status={order.status} />
      <ul className={styles['order-items']}>
        {order.items.map((item, index) => (
          <li key={index}>
            <strong>{item.quantity}×</strong> <span>{item.description}</span>
          </li>
        ))}
      </ul>
      <p className={styles.address}>
        <MapPin size={18} aria-hidden="true" />
        <span>
          <strong>Endereço de entrega</strong>
          <br />
          {order.deliveryAddress}
        </span>
      </p>
      {choices.length > 0 ? (
        <div className={styles['status-actions']}>
          <label htmlFor={'status-' + order.id}>Próximo status</label>
          <select
            id={'status-' + order.id}
            disabled={busy}
            value={target}
            onChange={(event) => {
              if (isOrderStatus(event.target.value)) setNext(event.target.value)
            }}
          >
            {choices.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
          {target === 'CANCELADO' && (
            <p className={styles.muted}>
              O cancelamento encerra este pedido e não pode ser desfeito.
            </p>
          )}
          <Button
            ref={actionRef}
            variant={target === 'CANCELADO' ? 'danger' : 'primary'}
            aria-label={
              (target === 'CANCELADO'
                ? 'Confirmar cancelamento de '
                : 'Atualizar pedido de ') + order.customer
            }
            {...(busy ? { loading: true, loadingLabel: 'Atualizando…' } : {})}
            onClick={() => {
              void update()
            }}
          >
            {target === 'CANCELADO'
              ? 'Confirmar cancelamento'
              : 'Atualizar status'}{' '}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <p className={styles.final}>
          <CheckCheck size={16} aria-hidden="true" />
          Pedido finalizado
        </p>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </article>
  )
}
