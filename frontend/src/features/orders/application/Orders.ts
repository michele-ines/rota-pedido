import type { NewOrder, OrderGateway, OrderStatus } from '../domain/order'
export class Orders {
  private readonly gateway: OrderGateway
  constructor(gateway: OrderGateway) {
    this.gateway = gateway
  }
  list() {
    return this.gateway.list()
  }
  get(id: string) {
    return this.gateway.get(id)
  }
  create(data: NewOrder) {
    if (
      data.customer.trim().length < 2 ||
      data.deliveryAddress.trim().length < 5 ||
      data.items.length < 1 ||
      data.items.length > 20 ||
      data.items.some(
        (item) =>
          !item.description.trim() ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 99,
      )
    ) {
      throw new Error('Confira cliente, endereço e itens do pedido.')
    }
    return this.gateway.create(data)
  }
  update(id: string, status: OrderStatus, version: number) {
    return this.gateway.update(id, status, version)
  }
}
