import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../shared/application/ApiError'
import { auth, orders } from './services'
import App from './App'

vi.mock('./services', () => ({
  auth: { me: vi.fn(), login: vi.fn(), register: vi.fn(), logout: vi.fn() },
  orders: { list: vi.fn() },
}))
beforeEach(() => {
  vi.mocked(auth.me).mockRejectedValue(new ApiError(401, 'Entre novamente.'))
  vi.mocked(orders.list).mockResolvedValue([])
})
describe('Sessão e acesso', () => {
  it('mostra acesso sem expor pedidos para visitantes', async () => {
    render(<App />)
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Novo pedido' }),
    ).not.toBeInTheDocument()
    expect(orders.list).not.toHaveBeenCalled()
  })
  it('mostra erro e permite tentar novamente quando o servidor está indisponível', async () => {
    vi.mocked(auth.me).mockRejectedValueOnce(
      new Error('Servidor indisponível.'),
    )
    const user = userEvent.setup()
    render(<App />)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Servidor indisponível.',
    )
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeVisible()
  })
  it('entra, mostra a lista vazia e encerra a sessão', async () => {
    const user = userEvent.setup()
    vi.mocked(auth.login).mockResolvedValue({
      id: 'user-1',
      name: 'Ana Silva',
      email: 'ana@example.com',
    })
    vi.mocked(auth.logout).mockResolvedValue()
    render(<App />)
    await screen.findByLabelText('E-mail')
    await user.type(screen.getByLabelText('E-mail'), 'ana@example.com')
    await user.type(screen.getByLabelText('Senha'), 'Senha de teste 123!')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(
      await screen.findByRole('heading', {
        name: 'Tudo pronto para o primeiro pedido',
      }),
    ).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeVisible()
  })
})
