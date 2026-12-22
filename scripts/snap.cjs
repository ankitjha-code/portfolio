// Dev helper: full-page screenshots at several widths -> $OUT (default ./snaps)
const { chromium } = require('@playwright/test')
const out = process.env.OUT || 'snaps'
;(async () => {
  const b = await chromium.launch()
  for (const [name, w, h, mob] of [['desk', 1440, 900, false], ['tab', 820, 1180, true], ['phone', 390, 844, true]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob })
    const errs = []
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
    p.on('pageerror', (e) => errs.push(e.message))
    await p.goto('http://localhost:4317/', { waitUntil: 'networkidle' })
    // trigger reveals by scrolling through the page
    for (let y = 0; y < 20000; y += 600) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(60) }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1200)
    await p.screenshot({ path: `${out}/${name}-top.png` })
    await p.screenshot({ path: `${out}/${name}-full.png`, fullPage: true })
    const ow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    console.log(name, 'overflowX', ow, 'errors', errs)
    await p.close()
  }
  await b.close()
})()
