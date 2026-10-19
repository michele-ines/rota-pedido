import { describe, expect, it, vi } from 'vitest'
import { Auth } from './Auth'
describe('Cadastro e acesso', () => {
  it('não envia campos de cadastro ao endpoint de login', async () => {
    const user = { id: 'user-1', name: 'Ana Silva', email: 'ana@example.com' }
    const gateway = {
      me: vi.fn(),
      register: vi.fn().mockResolvedValue(user),
      login: vi.fn().mockResolvedValue(user),
      logout: vi.fn(),
    }
    const auth = new Auth(gateway)
    await auth.register({
      name: 'Ana Silva',
      email: 'ana@example.com',
      password: 'Senha de teste 123!',
    })
    expect(gateway.login).toHaveBeenCalledWith({
      email: 'ana@example.com',
      password: 'Senha de teste 123!',
    })
  })
})
