import {
  ArrowUpRight,
  CheckCheck,
  Clock3,
  Layers3,
  CircleX,
} from 'lucide-react'
import type { Order } from '../domain/order'
import { summarizeOrders } from './order-view'
import type { OrderFilter } from './order-view'
import styles from './OrderSummary.module.css'

const metrics = [
  {
    key: 'total',
    filter: '',
    label: 'Todos os pedidos',
    caption: 'Sua operação em um só lugar',
    icon: Layers3,
    tone: 'neutral',
  },
  {
    key: 'active',
    filter: 'active',
    label: 'Em andamento',
    caption: 'Aguardando conclusão',
    icon: Clock3,
    tone: 'blue',
  },
  {
    key: 'delivered',
    filter: 'ENTREGUE',
    label: 'Entregues',
    caption: 'Entregas concluídas',
    icon: CheckCheck,
    tone: 'green',
  },
  {
    key: 'cancelled',
    filter: 'CANCELADO',
    label: 'Cancelados',
    caption: 'Pedidos encerrados',
    icon: CircleX,
    tone: 'red',
  },
] as const

export function OrderSummary({
  orders,
  filter,
  loading,
  onFilter,
}: {
  orders: readonly Order[]
  filter: OrderFilter
  loading: boolean
  onFilter(value: OrderFilter): void
}) {
  const summary = summarizeOrders(orders)
  return (
    <section
      className={styles.summary}
      aria-label="Resumo dos pedidos"
      aria-busy={loading}
    >
      {metrics.map(
        ({ key, filter: value, label, caption, icon: Icon, tone }) => (
          <button
            key={key}
            className={styles.metric}
            type="button"
            data-tone={tone}
            aria-pressed={filter === value}
            disabled={loading}
            onClick={() => onFilter(value)}
          >
            <span className={styles.top}>
              <span className={styles.icon}>
                <Icon size={19} aria-hidden="true" strokeWidth={1.8} />
              </span>
              <ArrowUpRight
                className={styles.arrow}
                size={16}
                aria-hidden="true"
              />
            </span>
            <span className={styles.value}>{loading ? '…' : summary[key]}</span>
            <span className={styles.label}>{label}</span>
            <span className={styles.caption}>{caption}</span>
          </button>
        ),
      )}
    </section>
  )
}
