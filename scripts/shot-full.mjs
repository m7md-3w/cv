// Dev helper: open the map full screen and screenshot the window. node scripts/shot-full.mjs <url> <out> [w] [h] [theme]
import { chromium } from 'playwright'
const [url, out, w = '1280', h = '800', theme = 'light'] = process.argv.slice(2)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: +w, height: +h }, colorScheme: theme, hasTouch: +w < 600 })
await p.goto(url)
await p.waitForTimeout(500)
await p.locator('.zoom button').last().click()
await p.waitForTimeout(500)
await p.screenshot({ path: out })
await b.close()
