import { Check, Circle, CircleDot } from 'lucide-react'
import type { OrderStatus } from '../domain/order'
import styles from './OrderProgress.module.css'
const steps = [
  { status: 'RECEBIDO', label: 'Recebido' },
  { status: 'EM_PREPARO', label: 'Preparo' },
  { status: 'SAIU_PARA_ENTREGA', label: 'Em rota' },
  { status: 'ENTREGUE', label: 'Entregue' },
] as const
export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'CANCELADO') return null
  const position = steps.findIndex((step) => step.status === status)
  return (
    <ol className={styles.progress} aria-label="Etapas de entrega">
      {steps.map((step, index) => {
        const complete = index < position || status === 'ENTREGUE'
        const current = index === position
        const Icon = complete ? Check : current ? CircleDot : Circle
        return (
          <li
            key={step.status}
            data-step={complete ? 'complete' : current ? 'current' : 'upcoming'}
            aria-current={current ? 'step' : undefined}
          >
            <span className={styles.point}>
              <Icon size={12} aria-hidden="true" strokeWidth={2.5} />
            </span>
            <span>{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
