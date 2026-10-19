import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { PasswordField } from './PasswordField'
it('alterna visibilidade preservando a senha e sem enviar o formulário', async () => {
  const submit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const user = userEvent.setup()
  render(
    <form onSubmit={submit}>
      <PasswordField label="Senha" name="password" />
    </form>,
  )
  const input = screen.getByLabelText('Senha')
  await user.type(input, 'segredo de teste')
  expect(input).toHaveAttribute('type', 'password')
  await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))
  expect(input).toHaveAttribute('type', 'text')
  expect(input).toHaveValue('segredo de teste')
  await user.click(screen.getByRole('button', { name: 'Ocultar senha' }))
  expect(input).toHaveAttribute('type', 'password')
  expect(submit).not.toHaveBeenCalled()
})
