import { describe, expect, it } from 'vitest'
import { readOrder } from './HttpOrderGateway'
const valid = {
  id: 'order-1',
  customer: 'Ana Silva',
  deliveryAddress: 'Rua Teste, 123',
  items: [{ description: 'Pizza', quantity: 1 }],
  status: 'RECEBIDO',
  version: 1,
  createdAt: '2026-10-18T12:00:00Z',
  updatedAt: '2026-10-18T12:00:00Z',
}
describe('Validação na fronteira da API', () => {
  it('aceita um pedido válido', () => {
    expect(readOrder(valid).items[0]?.quantity).toBe(1)
  })
  it.each([
    { ...valid, status: 'UNKNOWN' },
    { ...valid, items: [] },
    { ...valid, version: -1 },
    { ...valid, createdAt: 'invalid' },
    { ...valid, items: [{ description: 'Pizza', quantity: 1.5 }] },
    { ...valid, customer: null },
  ])('rejeita dados malformados', (payload) => {
    expect(() => readOrder(payload)).toThrow()
  })
})
