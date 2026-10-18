import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('conteúdo, foco, teclado, expansão e acessibilidade', async ({
  page,
}, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page).toHaveTitle('RotaPedido')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

  const skipLink = page.getByRole('link', { name: 'Pular para o conteúdo' })
  await expect(skipLink).toHaveCSS('clip-path', 'inset(50%)')
  await page.keyboard.press('Tab')
  await expect(skipLink).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  const control = page.getByRole('button', { name: /próximas etapas/ })
  await expect(control).toBeFocused()
  await expect(control).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(control).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('list')).toBeVisible()

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  await expect(skipLink).toHaveCSS('clip-path', 'inset(50%)')
  await page.screenshot({
    path: '../output/playwright/base-' + testInfo.project.name + '.png',
    fullPage: true,
  })
  expect(results.violations).toEqual([])
  expect(errors).toEqual([])
  await page.keyboard.press('Space')
  await expect(control).toHaveAttribute('aria-expanded', 'false')
})

test('refluxo sem rolagem horizontal em telas e texto ampliado', async ({
  page,
}) => {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.getByRole('button').click()
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true)
    const bounds = await page.getByRole('button').boundingBox()
    expect(bounds?.height).toBeGreaterThanOrEqual(44)
  }
  await page.setViewportSize({ width: 320, height: 900 })
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true)
  await expect(page.getByRole('button')).toBeVisible()
})

test('política de conteúdo e preferências de acessibilidade', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const response = await page.goto('/')
  expect(response?.headers()['content-security-policy']).toContain(
    "script-src 'self'",
  )
  expect(response?.headers()['x-content-type-options']).toBe('nosniff')
  expect(response?.headers()['referrer-policy']).toBe('no-referrer')
  await expect(page.getByRole('button')).toHaveCSS('transition-duration', '0s')
  await page.emulateMedia({ forcedColors: 'active' })
  await expect(page.getByRole('button')).toBeVisible()
})
