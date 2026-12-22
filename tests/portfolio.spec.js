import { test, expect } from '@playwright/test'
import { ledger } from '../src/data.js'

const EMAIL = 'ankitjha12589@gmail.com'
const isMobile = (testInfo) => testInfo.project.name === 'mobile'

test('loads with no console errors or hydration warnings', async ({ page }) => {
  const errors = []
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Ankit Kumar Jha')
  for (let y = 0; y < 16000; y += 800) await page.evaluate((y) => window.scrollTo(0, y), y)
  expect(errors).toEqual([])
})

test('content is readable without JavaScript (pre-rendered)', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Ankit Kumar Jha')
  for (const name of ['About', 'Experience', 'Selected projects', 'Skills', 'Education']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  }
  await page.getByRole('heading', { name: 'Cloud IDE' }).scrollIntoViewIfNeeded()
  await expect(page.getByText('reward coins now settle on their own', { exact: false })).toBeVisible()
  // collapsed case studies still ship their full text in the HTML (searchable, crawlable)
  await expect(page.getByText('3,000 job calls with 0 errors', { exact: false })).toBeAttached()
  await ctx.close()
})

for (const width of [360, 768, 1280, 1920]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test('every in-page link points at an element that exists', async ({ page }) => {
  await page.goto('/')
  const missing = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter((id) => !document.getElementById(id)),
  )
  expect(missing).toEqual([])
})

test('external links open safely, images have alt text', async ({ page }) => {
  await page.goto('/')
  const unsafe = await page.$$eval('a[target="_blank"]', (as) => as.filter((a) => !/noopener/.test(a.rel)).map((a) => a.href))
  expect(unsafe).toEqual([])
  const noAlt = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.alt.trim()).map((i) => i.src))
  expect(noAlt).toEqual([])
})

test('résumé PDF is served and download links point to it', async ({ page, request }) => {
  await page.goto('/')
  const hrefs = await page.$$eval('a[download]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))])
  expect(hrefs).toEqual(['/Ankit_Kumar_Jha_Resume.pdf'])
  const res = await request.get(hrefs[0])
  expect(res.status()).toBe(200)
  expect((await res.body()).subarray(0, 4).toString()).toBe('%PDF')
})

test('SEO basics: title, description, OG image, JSON-LD, robots', async ({ page, request }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Ankit Kumar Jha/)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /software engineer/i)
  const og = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect((await request.get(og)).status()).toBe(200)
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  expect(ld['@type']).toBe('Person')
  expect((await request.get('/robots.txt')).status()).toBe(200)
})

test('desktop nav scrolls to a section and marks it active', async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo), 'desktop nav only')
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Projects' }).click()
  await expect(page.locator('#projects')).toBeInViewport()
  await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'true')
})

test('mobile menu opens, closes on Escape and on link click', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo), 'mobile menu only')
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Open menu' })
  const menu = page.getByRole('navigation', { name: 'Menu' })
  await expect(menu.getByRole('link', { name: /About/ })).not.toBeInViewport()
  await toggle.click()
  await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
  await expect(menu.getByRole('link', { name: /About/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await menu.getByRole('link', { name: /Experience/ }).click()
  await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#experience')).toBeInViewport()
})

test('skip link is first in tab order and moves focus to main', async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo), 'keyboard test')
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('sections reveal on scroll', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const lead = page.locator('.lead')
  await expect(lead).toHaveCSS('opacity', '0')
  await lead.scrollIntoViewIfNeeded()
  await expect(lead).toHaveCSS('opacity', '1')
})

test('reduced motion shows everything at once with no transforms', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/', { waitUntil: 'networkidle' })
  const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length)
  expect(hidden).toBe(0)
  await expect(page.locator('.word').first()).toHaveCSS('animation-name', 'none')
  await ctx.close()
})

test('copy email puts the address on the clipboard and announces it', async ({ browser }, testInfo) => {
  test.skip(isMobile(testInfo), 'clipboard permission is desktop-only in Chromium')
  const ctx = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await ctx.newPage()
  await page.goto('/') // contexts from the browser fixture inherit baseURL from the config
  await page.getByRole('button', { name: 'Copy email' }).click()
  await expect(page.getByRole('status')).toHaveText('Email copied to clipboard')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL)
  await ctx.close()
})

// --- regressions found in the frontend review ---

test('next year does not break hydration (footer year)', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.clock.install({ time: new Date('2027-01-02T10:00:00') })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('#footer')).toContainText('© 2027')
  expect(errors).toEqual([])
})

test('open mobile menu keeps focus out of the page behind it', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo), 'mobile menu only')
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.locator('#main')).toHaveJSProperty('inert', true)
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement.closest('#main, #footer'))).toBe(false)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('#main')).toHaveJSProperty('inert', false)
})

test('widening the window with the menu open closes it and restores scrolling', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo), 'mobile menu only')
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.setViewportSize({ width: 1200, height: 800 })
  await expect(page.locator('body')).not.toHaveClass(/menu-open/)
  await expect(page.locator('#main')).toHaveJSProperty('inert', false)
  await page.evaluate(() => window.scrollTo(0, 1500))
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
})

test('scroll-driven parallax actually moves the outlined surname', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500) // let the entrance finish
  const t0 = await page.locator('.line-2').evaluate((el) => getComputedStyle(el).transform)
  await page.evaluate(() => window.scrollTo(0, 500))
  await page.waitForTimeout(300)
  const t1 = await page.locator('.line-2').evaluate((el) => getComputedStyle(el).transform)
  expect(t1).not.toBe(t0)
})

test('if the JS bundle fails, revealed content still appears', async ({ page }) => {
  await page.route(/\.js$/, (r) => r.abort())
  await page.goto('/')
  await page.waitForTimeout(3600)
  const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length)
  expect(hidden).toBe(0)
})

test('nav active link clears when back at the top', async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo), 'desktop nav only')
  await page.goto('/', { waitUntil: 'networkidle' })
  const nav = page.getByRole('navigation', { name: 'Sections' })
  await expect(nav.locator('[aria-current]')).toHaveCount(0)
  await page.locator('#about').scrollIntoViewIfNeeded()
  await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'true')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(nav.locator('[aria-current]')).toHaveCount(0)
})

test('ledger numbers count up from 0 and never drop once shown', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const num = page.locator('.stat-num').first()
  const seen = []
  await num.scrollIntoViewIfNeeded()
  for (let i = 0; i < 25; i++) { seen.push(Number((await num.textContent()).replace(/\D/g, ''))); await page.waitForTimeout(60) }
  await expect(num).toHaveText(String(ledger[0].value))
  expect(seen.every((v, i) => i === 0 || v >= seen[i - 1])).toBe(true)
})

test('project screenshots load once scrolled into view', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  for (const img of await page.locator('.frame-img img').all()) {
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(0)
  }
})

test('skip link stays off-screen until focused', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Skip to content' })).not.toBeInViewport()
})

test('choosing a menu link moves focus to that section', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo), 'mobile menu only')
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: /Skills/ }).click()
  await expect(page.locator('#skills')).toBeFocused()
})

// --- interactive explanations ---

test('case studies: first open, others collapsed, Expand all opens every one', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const cases = page.locator('#job-dentalkart details')
  await expect(cases).toHaveCount(5)
  await expect(cases.first()).toHaveAttribute('open', '')
  await expect(cases.nth(1)).not.toHaveAttribute('open', '')
  const btn = page.getByRole('button', { name: 'Expand all' })
  await btn.click()
  for (const d of await cases.all()) await expect(d).toHaveAttribute('open', '')
  await expect(page.getByRole('button', { name: 'Collapse all' })).toHaveAttribute('aria-pressed', 'true')
})

test('skills link to real evidence; skills without evidence are not clickable', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const skills = page.locator('#skills')
  await expect(skills.getByRole('button', { name: 'Java', exact: true })).toHaveCount(0)
  await skills.getByRole('button', { name: 'Redshift', exact: true }).click()
  const link = skills.getByRole('link', { name: /AI customer-support assistant/ })
  await expect(link).toBeVisible()
  await link.click()
  await expect(page.locator('#dk-support-ai details')).toHaveAttribute('open', '')
  await skills.getByRole('button', { name: 'AWS (EventBridge, SQS, Lambda)' }).click()
  await page.locator('#skills').scrollIntoViewIfNeeded()
  await skills.getByRole('link', { name: /Rewards ledger, performance & order events/ }).click()
  await expect(page.locator('#dk-rewards details')).toHaveAttribute('open', '')
})

test('every skill evidence link points at an element that exists', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const buttons = page.locator('#skills .skill-btn')
  const count = await buttons.count()
  expect(count).toBeGreaterThan(30)
  for (let i = 0; i < count; i++) {
    await buttons.nth(i).click()
    const hrefs = await page.$$eval('#skills .skill-panel:not([hidden]) a', (as) => as.map((a) => a.getAttribute('href')))
    expect(hrefs.length).toBeGreaterThan(0)
    for (const h of hrefs) expect(await page.locator(h).count(), h).toBe(1)
  }
})

test('architecture diagram explains the layer you pick', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const explain = page.locator('#ide-explain')
  await expect(explain).toContainText('The editor you type in')
  await page.getByRole('button', { name: /Project containers/ }).click()
  await expect(explain).toContainText('locked-down Docker container')
  await expect(page.getByRole('button', { name: /Project containers/ })).toHaveAttribute('aria-pressed', 'true')
})

test('all four projects are explained, with a link to the rest of the work', async ({ page }) => {
  await page.goto('/')
  for (const name of ['Cloud IDE', 'StreamJam', 'AI Career Coach', 'FotoVista']) {
    await expect(page.getByRole('heading', { level: 3, name, exact: true })).toBeAttached()
  }
  await expect(page.locator('.more-work a')).toHaveAttribute('href', 'https://github.com/ankitjha-code?tab=repositories')
})

test('contact shows the phone number as a tel: link', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#contact a[href="tel:+919971559828"]')).toHaveText('+91 99715 59828')
})
