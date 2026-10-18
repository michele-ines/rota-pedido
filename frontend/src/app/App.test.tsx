import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Página inicial', () => {
  it('abre e fecha as etapas pelo controle acessível', async () => {
    const user = userEvent.setup()
    render(<App />)
    const control = screen.getByRole('button', { name: 'Ver próximas etapas' })
    const region = document.getElementById('proximas-etapas')

    expect(control).toHaveAttribute('aria-expanded', 'false')
    expect(region).not.toBeVisible()
    await user.click(control)
    expect(control).toHaveAttribute('aria-expanded', 'true')
    expect(region).toBeVisible()
    expect(screen.getByRole('list')).toBeVisible()
    await user.click(control)
    expect(control).toHaveAttribute('aria-expanded', 'false')
    expect(region).not.toBeVisible()
  })

  it('permite abrir as etapas com o teclado', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.tab()
    expect(
      screen.getByRole('link', { name: 'Pular para o conteúdo' }),
    ).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard(' ')
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
  })
})
