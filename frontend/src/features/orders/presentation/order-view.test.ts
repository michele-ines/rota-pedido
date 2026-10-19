import { describe, expect, it } from 'vitest'
import { filterOrders, summarizeOrders, isOrderFilter } from './order-view'
import type { Order, OrderStatus } from '../domain/order'
const order = (status: OrderStatus, customer = 'João'): Order => ({
  id: status,
  status,
  customer,
  items: [],
  deliveryAddress: 'Rua Teste',
  createdAt: '2026-10-19T12:00:00Z',
  updatedAt: '2026-10-19T12:00:00Z',
  version: 0,
})
describe('visão dos pedidos', () => {
  it('conta pedidos ativos sem incluir os encerrados', () => {
    expect(
      summarizeOrders([
        order('RECEBIDO'),
        order('ENTREGUE'),
        order('CANCELADO'),
      ]),
    ).toEqual({ total: 3, active: 1, delivered: 1, cancelled: 1 })
  })
  it('combina busca sem acentos com o filtro de andamento', () => {
    expect(
      filterOrders(
        [order('RECEBIDO'), order('ENTREGUE')],
        ' JOAO ',
        'active',
      ).map((item) => item.status),
    ).toEqual(['RECEBIDO'])
  })
  it('aceita somente filtros conhecidos', () => {
    expect(isOrderFilter('active')).toBe(true)
    expect(isOrderFilter('desconhecido')).toBe(false)
  })
})
