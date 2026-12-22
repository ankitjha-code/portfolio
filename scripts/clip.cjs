// Dev helper: element screenshots. Usage: node scripts/clip.cjs <width> <outdir> <selector>...
const { chromium } = require('@playwright/test')
const [w, out, ...sels] = process.argv.slice(2)
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: +w, height: 900 } })
  await p.goto('http://localhost:4317/', { waitUntil: 'networkidle' })
  await p.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in')))
  await p.waitForTimeout(900)
  for (const [i, s] of sels.entries()) {
    await p.locator(s).first().screenshot({ path: `${out}/clip-${w}-${i}.png` })
  }
  await b.close()
})()
