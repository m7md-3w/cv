// Dev helper: full-page screenshots of the built site (npm run preview must be running).
//   node scripts/shots.mjs [baseUrl] [outDir] [only, e.g. desktop-ar-light]
import { chromium } from 'playwright'
const base = process.argv[2] ?? 'http://localhost:4173'
const out = process.argv[3] ?? '.'
const only = process.argv[4]
const browser = await chromium.launch()
for (const [name, w, h] of [['desktop', 1280, 800], ['mobile', 390, 844]]) {
  for (const lang of ['en', 'ar']) {
    for (const theme of ['light', 'dark']) {
      const id = `${name}-${lang}-${theme}`
      if (only ? id !== only : name === 'mobile' && theme === 'dark') continue
      const page = await browser.newPage({ viewport: { width: w, height: h }, colorScheme: theme })
      await page.goto(`${base}/?lang=${lang}`)
      await page.waitForTimeout(300)
      await page.screenshot({ path: `${out}/${id}.png`, fullPage: true })
      await page.close()
    }
  }
}
await browser.close()
