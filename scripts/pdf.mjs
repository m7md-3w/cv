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
  for (const page of doc.getPages()) screenOnlyLinkStyle(doc, page)
  return { bytes: await doc.save(), pages: doc.getPageCount() }
}

/**
 * Links look blue and underlined on screen, but print as plain text.
 * Each link gets an overlay annotation WITHOUT the Print flag, so viewers draw it and printers
 * skip it. The overlay is a blue box in "Screen" blend mode (dark text turns blue, white paper
 * stays white) plus a blue underline. It is read-only and sits under the link, so clicks still
 * reach the link.
 */
const BLUE = [0.04, 0.28, 0.78]
function screenOnlyLinkStyle(doc, page) {
  const ctx = doc.context
  const annots = page.node.Annots()
  if (!annots) return
  const overlays = []
  for (let i = 0; i < annots.size(); i++) {
    const a = annots.lookup(i)
    if (a?.get(PDFName.of('Subtype'))?.toString() !== '/Link') continue
    const [x0, y0, x1, y1] = a.lookup(PDFName.of('Rect')).asArray().map((n) => n.asNumber())
    const h = y1 - y0
    const ul = y0 + h * 0.2 // just under the baseline
    const ops = [
      '/Scr gs', `${BLUE.join(' ')} rg`, `${x0} ${y0} ${x1 - x0} ${h} re f`,
      '/Nrm gs', `${BLUE.join(' ')} RG`, '0.6 w', `${x0} ${ul} m ${x1} ${ul} l S`,
    ].join('\n')
    const ap = ctx.register(ctx.stream(ops, {
      Type: 'XObject', Subtype: 'Form', BBox: [x0, y0, x1, y1],
      Resources: { ExtGState: { Scr: { Type: 'ExtGState', BM: 'Screen' }, Nrm: { Type: 'ExtGState', BM: 'Normal' } } },
    }))
    overlays.push(ctx.register(ctx.obj({
      Type: 'Annot', Subtype: 'Underline', Rect: [x0, y0, x1, y1],
      QuadPoints: [x0, y1, x1, y1, x0, y0, x1, y0], C: BLUE,
      F: 64 | 128, // ReadOnly + Locked; no Print flag (4) = screen only
      AP: { N: ap },
    })))
  }
  // Overlays first, so the links stay on top for clicks.
  for (const ref of overlays.reverse()) annots.insert(0, ref)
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
