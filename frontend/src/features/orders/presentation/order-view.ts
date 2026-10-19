import type { Order, OrderStatus } from '../domain/order'
import { isOrderStatus } from '../domain/order'

export type OrderFilter = OrderStatus | 'active' | ''
export type OrderSummary = Readonly<{
  total: number
  active: number
  delivered: number
  cancelled: number
}>

export function summarizeOrders(orders: readonly Order[]): OrderSummary {
  return orders.reduce(
    (summary, order) => ({
      total: summary.total + 1,
      active:
        summary.active +
        (order.status !== 'ENTREGUE' && order.status !== 'CANCELADO' ? 1 : 0),
      delivered: summary.delivered + (order.status === 'ENTREGUE' ? 1 : 0),
      cancelled: summary.cancelled + (order.status === 'CANCELADO' ? 1 : 0),
    }),
    { total: 0, active: 0, delivered: 0, cancelled: 0 },
  )
}

export function isOrderFilter(value: unknown): value is OrderFilter {
  return value === '' || value === 'active' || isOrderStatus(value)
}

function searchText(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .trim()
}

export function filterOrders(
  orders: readonly Order[],
  query: string,
  filter: OrderFilter,
) {
  const search = searchText(query)
  return orders.filter((order) => {
    const matchesStatus =
      filter === 'active'
        ? order.status !== 'ENTREGUE' && order.status !== 'CANCELADO'
        : !filter || order.status === filter
    return matchesStatus && searchText(order.customer).includes(search)
  })
}
