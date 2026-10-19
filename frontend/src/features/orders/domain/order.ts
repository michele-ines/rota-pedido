export const STATUSES = [
  'RECEBIDO',
  'EM_PREPARO',
  'SAIU_PARA_ENTREGA',
  'ENTREGUE',
  'CANCELADO',
] as const
export type OrderStatus = (typeof STATUSES)[number]
export type OrderItem = Readonly<{ description: string; quantity: number }>
export type NewOrder = Readonly<{
  customer: string
  items: readonly OrderItem[]
  deliveryAddress: string
}>
export type Order = NewOrder &
  Readonly<{
    id: string
    status: OrderStatus
    createdAt: string
    updatedAt: string
    version: number
  }>
export const STATUS_LABELS: Record<OrderStatus, string> = {
  RECEBIDO: 'Recebido',
  EM_PREPARO: 'Em preparo',
  SAIU_PARA_ENTREGA: 'Saiu para entrega',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}
export const NEXT_STATUSES: Record<OrderStatus, readonly OrderStatus[]> = {
  RECEBIDO: ['EM_PREPARO', 'CANCELADO'],
  EM_PREPARO: ['SAIU_PARA_ENTREGA', 'CANCELADO'],
  SAIU_PARA_ENTREGA: ['ENTREGUE', 'CANCELADO'],
  ENTREGUE: [],
  CANCELADO: [],
}
export function isOrderStatus(value: unknown): value is OrderStatus {
  return STATUSES.some((status) => status === value)
}
export interface OrderGateway {
  list(): Promise<readonly Order[]>
  get(id: string): Promise<Order>
  create(data: NewOrder): Promise<Order>
  update(id: string, status: OrderStatus, version: number): Promise<Order>
}
