// Render the print build (dist-print/) into dist/cv-en.pdf and dist/cv-ar.pdf.
// Run after `vite build` and `vite build --mode print` (npm run build does all three).
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright'

const ROOT = 'dist-print'
const OUT = 'dist'
const MAX_PAGES = 2
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' }

// Tiny static server for the print build (fonts need http, not file://).
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  try {
    const body = await readFile(join(ROOT, path === '/' ? 'print.html' : path))
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`

await mkdir(OUT, { recursive: true })
const browser = await chromium.launch()
let failed = false
try {
  for (const lang of ['en', 'ar']) {
    const page = await browser.newPage()
    await page.goto(`${base}/print.html?lang=${lang}`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const file = join(OUT, `cv-${lang}.pdf`)
    const pdf = await page.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true })
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length
    console.log(`${file}: ${pages} page(s), ${(pdf.length / 1024).toFixed(0)} KB`)
    if (pages > MAX_PAGES) {
      console.error(`  !! more than ${MAX_PAGES} pages: shorten the content`)
      failed = true
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(failed ? 1 : 0)
