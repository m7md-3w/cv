// Render the print build (dist-print/) into dist/cv-en.pdf and dist/cv-ar.pdf.
// Run after `vite build` and `vite build --mode print` (npm run build does all three).
import { createServer } from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright'
import { PDFDocument, PDFName, PDFHexString } from 'pdf-lib'
import { cvVersion, pdfFileName } from './version.mjs'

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

/** Standard PDF properties (File → Properties in any viewer). Nothing hidden, nothing per download. */
async function withMetadata(bytes, m) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false })
  const date = new Date(`${m.updated}T12:00:00Z`) // the last CONTENT change, not the build time
  doc.setTitle(m.title, { showInWindowTitleBar: true })
  doc.setAuthor(m.author)
  doc.setSubject(m.subject)
  doc.getInfoDict().set(PDFName.of('Keywords'), PDFHexString.fromText(m.keywords)) // keep the commas
  doc.setCreator('cv.3node.net')
  doc.setProducer('Chromium + pdf-lib')
  doc.setLanguage(m.lang)
  doc.setCreationDate(date)
  doc.setModificationDate(date)
  doc.getInfoDict().set(PDFName.of('Version'), PDFHexString.fromText(m.version))
  return { bytes: await doc.save(), pages: doc.getPageCount() }
}

await mkdir(OUT, { recursive: true })
// File names for the download function (functions/), which serves the PDFs with a dated name.
const v = cvVersion()
await mkdir('server', { recursive: true })
await writeFile('server/meta.generated.json', JSON.stringify({ version: v.id, en: pdfFileName('en', v.updated), ar: pdfFileName('ar', v.updated) }) + '\n')
const browser = await chromium.launch()
let failed = false
try {
  for (const lang of ['en', 'ar']) {
    const page = await browser.newPage()
    await page.goto(`${base}/print.html?lang=${lang}`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const file = join(OUT, `cv-${lang}.pdf`)
    const raw = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true })
    const meta = await page.evaluate(() =>
      Object.fromEntries([...document.querySelectorAll('meta[name^="cv:"]')].map((m) => [m.name.slice(3), m.content])),
    )
    const { bytes, pages } = await withMetadata(raw, { ...meta, title: await page.title() })
    const pdf = Buffer.from(bytes)
    await writeFile(file, pdf)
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
