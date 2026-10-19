import { CheckCheck, CircleX, Clock3, CookingPot, Truck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { OrderStatus } from '../domain/order'
import { STATUS_LABELS } from '../domain/order'
import styles from '../../../shared/styles/Screen.module.css'
const icons: Record<OrderStatus, LucideIcon> = {
  RECEBIDO: Clock3,
  EM_PREPARO: CookingPot,
  SAIU_PARA_ENTREGA: Truck,
  ENTREGUE: CheckCheck,
  CANCELADO: CircleX,
}
export function StatusBadge({ status }: { status: OrderStatus }) {
  const Icon = icons[status]
  return (
    <span className={styles.status} data-status={status}>
      <Icon size={14} strokeWidth={2} aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  )
}
