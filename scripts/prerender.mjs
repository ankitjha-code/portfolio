// Post-build: inline the server-rendered app into dist/index.html, preload the display font,
// and write robots.txt (+ sitemap/canonical when SITE_URL is set, e.g. SITE_URL=https://ankitjha-code.github.io/portfolio BASE_PATH=/portfolio/ npm run build).
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const dist = resolve('dist')
const base = process.env.BASE_PATH || '/'
const { render } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)
let html = readFileSync(`${dist}/index.html`, 'utf8')

const app = render()
if (!html.includes('<!--app-->')) throw new Error('index.html is missing the <!--app--> marker')
html = html.replace('<!--app-->', app)

const font = readdirSync(`${dist}/assets`).find((f) => /^geist-latin-wght-normal-.*\.woff2$/.test(f))
if (font) html = html.replace('</title>', `</title>\n    <link rel="preload" href="${base}assets/${font}" as="font" type="font/woff2" crossorigin />`)

const site = process.env.SITE_URL?.replace(/\/$/, '')
let robots = 'User-agent: *\nAllow: /\n'
if (site) {
  html = html
    .replace(`content="${base}og.png"`, `content="${site}/og.png"`) // Vite has already prefixed the base
    .replace('</title>', `</title>\n    <link rel="canonical" href="${site}/" />\n    <meta property="og:url" content="${site}/" />`)
  robots += `Sitemap: ${site}/sitemap.xml\n`
  writeFileSync(`${dist}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`)
} else {
  console.warn('prerender: SITE_URL not set, so no sitemap.xml or canonical URL was written')
}
writeFileSync(`${dist}/robots.txt`, robots)
writeFileSync(`${dist}/index.html`, html)
rmSync('dist-ssr', { recursive: true, force: true })
console.log(`prerender: ${app.length.toLocaleString()} chars of HTML inlined${font ? ', font preloaded' : ''}`)
