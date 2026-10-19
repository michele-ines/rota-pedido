import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('acesso: teclado, responsividade, contraste e preferências', async ({
  page,
}, info) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const response = await page.goto('/')
  expect(response?.headers()['content-security-policy']).toContain(
    "script-src 'self'",
  )
  await expect(
    page.getByRole('button', { name: 'Entrar', exact: true }),
  ).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Pular para o conteúdo' }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([])
  await page.screenshot({
    path: '../output/playwright/login-' + info.project.name + '.png',
    fullPage: true,
  })
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true)
  }
  await page.setViewportSize({ width: 320, height: 900 })
  // Keep the platform font and exercise a fallback as well.
  for (const fontFamily of ['', 'Arial, sans-serif']) {
    await page.evaluate((font) => {
      document.documentElement.style.fontSize = '200%'
      document.documentElement.style.fontFamily = font
    }, fontFamily)
    const layout = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflowing: [...document.querySelectorAll('body *')]
        .filter(
          (element) =>
            element.getBoundingClientRect().right >
            document.documentElement.clientWidth + 1,
        )
        .map((element) => ({
          tag: element.tagName,
          className: element.getAttribute('class'),
        })),
    }))
    expect(layout.scrollWidth, JSON.stringify(layout)).toBeLessThanOrEqual(
      layout.width,
    )
  }
  await page.screenshot({
    path: '../output/playwright/zoom-' + info.project.name + '.png',
    fullPage: true,
  })
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await expect(
    page.getByRole('button', { name: 'Entrar', exact: true }),
  ).toHaveCSS('transition-duration', '0s')
  expect(errors).toEqual([])
})

test('fluxo real: cadastro, pedidos, status, falha, sessão e logout', async ({
  page,
}, info) => {
  const suffix = info.project.name + '-' + Date.now()
  const email = suffix + '@example.com'
  const customer = 'Cliente ' + suffix
  const password = 'Senha de teste 123!'
  await page.goto('/')
  await page.getByRole('button', { name: 'Cadastre-se' }).click()
  await page
    .getByLabel('Nome', { exact: true })
    .fill('Operador ' + info.project.name)
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Criar conta', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Pedidos', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Novo pedido', exact: true }).click()
  await expect(page.getByLabel('Cliente', { exact: true })).toBeFocused()
  await page.getByLabel('Cliente', { exact: true }).fill(customer)
  await page.getByLabel('Endereço de entrega').fill('Rua Teste, 123, Centro')
  await page.getByLabel('Item 1', { exact: true }).fill('Pizza de queijo')
  await page.getByLabel('Quantidade do item 1', { exact: true }).fill('2')
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([])
  await page.getByRole('button', { name: 'Salvar pedido' }).click()
  const card = page.getByRole('article', {
    name: 'Pedido de ' + customer,
    exact: true,
  })
  await expect(card).toContainText('Recebido')
  await page.reload()
  await expect(card).toContainText('Pizza de queijo')
  for (const [status, label] of [
    ['EM_PREPARO', 'Em preparo'],
    ['SAIU_PARA_ENTREGA', 'Saiu para entrega'],
    ['ENTREGUE', 'Entregue'],
  ]) {
    if (!status || !label) throw new Error('Missing test status')
    await card.getByLabel('Próximo status').selectOption(status)
    await card
      .getByRole('button', {
        name: 'Atualizar pedido de ' + customer,
        exact: true,
      })
      .click()
    await expect(card.locator('[data-status]')).toHaveText(label)
  }
  await expect(card).toContainText('Pedido finalizado')
  await expect(card).toBeFocused()
  await page.getByLabel('Buscar cliente').fill(customer)
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([])
  await page.screenshot({
    path: '../output/playwright/orders-' + info.project.name + '.png',
    fullPage: true,
  })

  await page.getByRole('button', { name: 'Novo pedido', exact: true }).click()
  await page
    .getByLabel('Cliente', { exact: true })
    .fill(customer + ' cancelado')
  await page.getByLabel('Endereço de entrega').fill('Rua Teste, 456, Centro')
  await page.getByLabel('Item 1', { exact: true }).fill('Lanche')
  await page.getByRole('button', { name: 'Adicionar item' }).click()
  await page.getByLabel('Item 2', { exact: true }).fill('Suco')
  await page.getByRole('button', { name: 'Remover item 2' }).click()
  await page.getByRole('button', { name: 'Adicionar item' }).click()
  await page.getByLabel('Item 2', { exact: true }).fill('Água')
  await page.getByRole('button', { name: 'Salvar pedido' }).click()
  const cancelled = page.getByRole('article', {
    name: 'Pedido de ' + customer + ' cancelado',
    exact: true,
  })
  await expect(cancelled).toContainText('Água')
  await cancelled.getByLabel('Próximo status').selectOption('CANCELADO')
  await cancelled
    .getByRole('button', {
      name: 'Confirmar cancelamento de ' + customer + ' cancelado',
      exact: true,
    })
    .click()
  await expect(cancelled.locator('[data-status]')).toHaveText('Cancelado')
  await expect(cancelled).toContainText('Pedido finalizado')
  await expect(cancelled).toBeFocused()
  await page.getByLabel('Buscar cliente').fill(customer)
  const listResponse = await page.request.get('/api/orders')
  expect(listResponse.status()).toBe(200)
  const list: unknown = await listResponse.json()
  expect(Array.isArray(list)).toBe(true)
  await page.route('**/api/orders', (route) =>
    route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }),
  )
  await page.getByRole('button', { name: 'Atualizar lista' }).click()
  await expect(page.getByRole('alert')).toContainText('Não foi possível')
  await page.unroute('**/api/orders')
  await page.getByRole('button', { name: 'Atualizar lista' }).click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByLabel('Filtrar por status').selectOption('EM_PREPARO')
  await expect(
    page.getByRole('heading', { name: 'Nenhum pedido com esses filtros' }),
  ).toBeVisible()
  await page.context().clearCookies()
  await page.getByRole('button', { name: 'Atualizar lista' }).click()
  await expect(
    page.getByRole('button', { name: 'Entrar', exact: true }),
  ).toBeVisible()
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill('senha incorreta')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'E-mail ou senha inválidos.' }),
  ).toBeVisible()
  await page.getByLabel('Senha', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Pedidos', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Sair', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Entrar', exact: true }),
  ).toBeVisible()
  expect((await page.request.get('/api/orders')).status()).toBe(401)
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
})
