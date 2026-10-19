import type {
  NewOrder,
  Order,
  OrderGateway,
  OrderStatus,
} from '../domain/order'
import { isOrderStatus } from '../domain/order'
import {
  HttpClient,
  record,
  text,
} from '../../../shared/infrastructure/HttpClient'
export function readOrder(data: unknown): Order {
  if (
    !record(data) ||
    !isOrderStatus(data.status) ||
    !Array.isArray(data.items) ||
    data.items.length < 1 ||
    data.items.length > 20 ||
    typeof data.version !== 'number' ||
    !Number.isSafeInteger(data.version) ||
    data.version < 0
  )
    throw new Error('Dados de pedido inválidos.')
  const items = data.items.map((item: unknown) => {
    if (
      !record(item) ||
      typeof item.quantity !== 'number' ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    )
      throw new Error('Item de pedido inválido.')
    return { description: text(item.description), quantity: item.quantity }
  })
  const createdAt = text(data.createdAt)
  const updatedAt = text(data.updatedAt)
  if (
    !Number.isFinite(Date.parse(createdAt)) ||
    !Number.isFinite(Date.parse(updatedAt))
  )
    throw new Error('Data de pedido inválida.')
  return {
    id: text(data.id),
    customer: text(data.customer),
    items,
    deliveryAddress: text(data.deliveryAddress),
    status: data.status,
    version: data.version,
    createdAt,
    updatedAt,
  }
}
export class HttpOrderGateway implements OrderGateway {
  private readonly http: HttpClient
  constructor(http: HttpClient) {
    this.http = http
  }
  async list() {
    const data = await this.http.request('/orders')
    if (!Array.isArray(data)) throw new Error('Lista de pedidos inválida.')
    return data.map((entry: unknown) => readOrder(entry))
  }
  async get(id: string) {
    return readOrder(
      await this.http.request('/orders/' + encodeURIComponent(id)),
    )
  }
  async create(data: NewOrder) {
    return readOrder(await this.http.request('/orders', 'POST', data))
  }
  async update(id: string, status: OrderStatus, version: number) {
    return readOrder(
      await this.http.request(
        '/orders/' + encodeURIComponent(id) + '/status',
        'PATCH',
        { status, version },
      ),
    )
  }
}
