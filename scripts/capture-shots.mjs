// Captures real screenshots of the live project demos into public/shots.
// Run: node scripts/capture-shots.mjs  (StreamJam: host returned 503; Cloud IDE: landing page only, an editor capture needs a signed-in session.)
import { chromium } from '@playwright/test'

const targets = [
  ['career-coach', 'https://ai-career-coach-master-tau.vercel.app'],
]
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
for (const [name, url] of targets) {
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90_000 })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `public/shots/${name}.jpg`, type: 'jpeg', quality: 72 })
    console.log('ok', name)
  } catch (e) {
    console.log('FAILED', name, e.message.split('\n')[0])
  }
}
await browser.close()
