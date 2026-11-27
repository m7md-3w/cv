// Dev helper: screenshot one element. node scripts/shot-el.mjs <url> <selector> <out.png> [width] [theme] [clickSelector]
import { chromium } from 'playwright'
const [url, sel, out, w = '1280', theme = 'light', click] = process.argv.slice(2)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: +w, height: 900 }, colorScheme: theme })
await p.goto(url)
await p.waitForTimeout(600)
if (click) { await p.locator(click).first().click(); await p.waitForTimeout(400) }
await p.locator(sel).screenshot({ path: out })
await b.close()
