// Renders public/og.png (1200×630 social preview) in the site's own type and colours. Run: npm run og
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Inlined as data URLs: a page built with setContent may not load file:// fonts.
const font = (pkg, file) => `data:font/woff2;base64,${readFileSync(resolve(`node_modules/@fontsource-variable/${pkg}/files/${file}`)).toString('base64')}`
const html = `<!doctype html><html><head><style>
@font-face { font-family: G; src: url(${font('geist', 'geist-latin-wght-normal.woff2')}); font-weight: 100 900; }
@font-face { font-family: M; src: url(${font('geist-mono', 'geist-mono-latin-wght-normal.woff2')}); font-weight: 100 900; }
body { margin: 0; width: 1200px; height: 630px; background: #0d0e0b; color: #eceae3; font-family: G; position: relative; overflow: hidden; }
.grid { position: absolute; inset: 0; background: linear-gradient(rgb(236 234 227/10%) 1px, transparent 1px) 0 0/100% 90px, linear-gradient(90deg, rgb(236 234 227/10%) 1px, transparent 1px) 0 0/90px 100%; mask-image: radial-gradient(ellipse at 70% 30%, #000 20%, transparent 75%); }
.glow { position: absolute; width: 700px; height: 700px; right: -150px; top: -250px; background: radial-gradient(circle, rgb(212 255 58/18%), transparent 60%); }
.in { position: absolute; inset: 64px 72px; display: flex; flex-direction: column; }
.k { font-family: M; font-size: 22px; letter-spacing: .04em; text-transform: uppercase; color: #a6a59c; display: flex; align-items: center; gap: 14px; }
.k i { width: 12px; height: 12px; border-radius: 50%; background: #d4ff3a; }
h1 { font-size: 138px; line-height: .86; letter-spacing: -.055em; margin: 40px 0 0; font-weight: 700; }
h1 span { color: transparent; -webkit-text-stroke: 2px #eceae3; display: block; }
.r { margin-top: auto; display: flex; justify-content: space-between; align-items: end; font-size: 28px; }
.r b { font-family: M; color: #d4ff3a; font-weight: 500; font-size: 22px; text-transform: uppercase; letter-spacing: .04em; }
.n { font-family: M; font-size: 20px; color: #a6a59c; text-align: right; line-height: 1.6; }
.n em { font-style: normal; color: #d4ff3a; }
</style></head><body><div class="grid"></div><div class="glow"></div><div class="in">
<div class="k"><i></i>Software Engineer · New Delhi</div>
<h1>Ankit<span>Kumar Jha</span></h1>
<div class="r"><b>NestJS · Django · FastAPI · React</b><div class="n"><em>157</em> merged PRs · <em>15</em> services<br>Dentalkart · MobiKwik</div></div>
</div></body></html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og.png' })
await browser.close()
console.log('wrote public/og.png')
