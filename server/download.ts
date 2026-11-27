/**
 * Serves a CV PDF and counts the download. Runs at Cloudflare (Pages Functions).
 *
 * Stored per download: time, pdf (en/ar), source (site button or a direct/forwarded link),
 * country, referring DOMAIN, browser family, bot flag, CV version.
 * Never stored: IP address, full user agent, full referrer URL, cookies. Nothing identifies a person.
 * If logging fails, the PDF is still served: counting must never block a download.
 */
import meta from './meta.generated.json'

interface D1 {
  prepare(sql: string): { bind(...v: unknown[]): { run(): Promise<unknown> } }
}
interface Env {
  ASSETS: { fetch(r: Request): Promise<Response> }
  STATS?: D1
}
interface Ctx {
  request: Request & { cf?: { country?: string } }
  env: Env
  waitUntil(p: Promise<unknown>): void
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|slack|discord|skype|linkedin|embedly|curl|wget|python|go-http|headless|lighthouse/i

function client(ua: string): string {
  const family = /Edg\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /SamsungBrowser/.test(ua) ? 'Samsung'
    : /Firefox\//.test(ua) ? 'Firefox'
    : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : 'other'
  return `${family}${/Mobi|Android|iPhone|iPad/.test(ua) ? ' · mobile' : ''}`
}

/** A viewer may fetch one PDF in many byte ranges; only the first piece counts (when the header is visible). */
const firstPiece = (range: string | null) => !range || /^bytes=0-/.test(range)

export async function servePdf(ctx: Ctx, lang: 'en' | 'ar'): Promise<Response> {
  const { request, env } = ctx
  const asset = await env.ASSETS.fetch(request)
  const res = new Response(asset.body, asset)
  res.headers.set('Content-Disposition', `inline; filename="${meta[lang]}"`)
  res.headers.set('Cache-Control', 'no-store') // every download reaches this function, so it's counted
  res.headers.set('X-Content-Type-Options', 'nosniff')

  if (env.STATS && request.method === 'GET' && (asset.status === 200 || asset.status === 206) && firstPiece(request.headers.get('Range'))) {
    const url = new URL(request.url)
    const ua = request.headers.get('User-Agent') ?? ''
    let referrer: string | null = null
    try { referrer = new URL(request.headers.get('Referer') ?? '').hostname || null } catch { /* none */ }
    const bot = BOT.test(ua) || !ua
    ctx.waitUntil(
      (async () => {
        const row = [lang, url.searchParams.get('src') === 'button' ? 'button' : 'direct', request.cf?.country ?? null, referrer, bot ? 'bot' : client(ua), bot ? 1 : 0, meta.version]
        // PDF viewers fetch one file in several requests (and Cloudflare doesn't show us the Range
        // header), so the same pdf + browser + country within 60 s counts as one download.
        await env.STATS!.prepare(
          `INSERT INTO downloads (pdf, source, country, referrer, client, is_bot, version)
           SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
           WHERE NOT EXISTS (SELECT 1 FROM downloads WHERE pdf = ?1 AND client = ?5 AND country IS ?3 AND ts > datetime('now', '-60 seconds'))`,
        ).bind(...row).run()
        // retention: now and then, drop rows older than a year
        if (Math.random() < 0.02) await env.STATS!.prepare("DELETE FROM downloads WHERE ts < datetime('now', '-365 days')").bind().run()
      })().catch(() => { /* never block or break a download */ }),
    )
  }
  return res
}
