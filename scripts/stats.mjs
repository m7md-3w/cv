// Download report from the cv-stats D1 database.
//   npm run stats            last 30 days
//   npm run stats -- 90      last 90 days
// Token: $CLOUDFLARE_API_TOKEN, or ~/.config/cloudflare/cv-token (needs D1 read).
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'

const days = Math.max(1, Number(process.argv[2]) || 30)
const token = (process.env.CLOUDFLARE_API_TOKEN ?? readFileSync(`${homedir()}/.config/cloudflare/cv-token`, 'utf8')).trim()
const CF = 'https://api.cloudflare.com/client/v4'
const api = async (path, body) => {
  const r = await fetch(CF + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const j = await r.json()
  if (!j.success) throw new Error(JSON.stringify(j.errors))
  return j.result
}
const acc = (await api('/accounts'))[0].id
const db = (await api(`/accounts/${acc}/d1/database?name=cv-stats`))[0].uuid
const q = async (sql) => (await api(`/accounts/${acc}/d1/database/${db}/query`, { sql: sql.replaceAll('$DAYS', `-${days} days`) }))[0].results

const since = "ts >= datetime('now', '$DAYS')"
const people = `${since} AND is_bot = 0`
const [totals] = await q(`SELECT
  SUM(pdf = 'en' AND is_bot = 0) en, SUM(pdf = 'ar' AND is_bot = 0) ar, SUM(is_bot) bots FROM downloads WHERE ${since}`)
const top = async (col, n = 6) =>
  (await q(`SELECT COALESCE(${col}, '(none)') k, COUNT(*) c FROM downloads WHERE ${people} GROUP BY k ORDER BY c DESC LIMIT ${n}`))
    .map((r) => `${r.k} ${r.c}`).join('   ') || '-'
const recent = await q(`SELECT ts, pdf, source, country, referrer, client FROM downloads WHERE ${people} ORDER BY ts DESC LIMIT 8`)

const pad = (s) => s.padEnd(18)
console.log(`\nDownloads, last ${days} days (people only; bots and link previews counted apart)\n`)
console.log(pad('PDF'), `EN ${totals.en ?? 0}   AR ${totals.ar ?? 0}   (bots/previews: ${totals.bots ?? 0})`)
console.log(pad('Source'), await top('source'))
console.log(pad('Countries'), await top('country'))
console.log(pad('Referrers'), await top('referrer'))
console.log(pad('Browsers'), await top('client'))
console.log(pad('CV versions'), await top('version', 3))
console.log('\nLatest:')
for (const r of recent) console.log(`  ${r.ts}  ${r.pdf}  ${r.source.padEnd(6)}  ${(r.country ?? '-').padEnd(3)}  ${(r.referrer ?? '-').padEnd(16)}  ${r.client}`)
if (!recent.length) console.log('  (none yet)')
