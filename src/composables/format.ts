import type { Lang, Period } from '@/content/types'

const locale = (lang: Lang) => (lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB')

function parseYm(ym: string): Date {
  const [y, m] = ym.split('-').map(Number)
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, 1))
}

export function fmtMonth(ym: string, lang: Lang): string {
  return new Intl.DateTimeFormat(locale(lang), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parseYm(ym))
}

export function fmtDate(ymd: string, lang: Lang): string {
  return new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(ymd + 'T00:00:00Z'))
}

export function nowYm(): string {
  const d = new Date()
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

/** Whole months between two 'YYYY-MM' values, counting both ends. */
export function monthsBetween(a: string, b: string): number {
  const [ay = 0, am = 0] = a.split('-').map(Number)
  const [by = 0, bm = 0] = b.split('-').map(Number)
  return (by - ay) * 12 + (bm - am) + 1
}

function arCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one
  if (n === 2) return two
  if (n >= 3 && n <= 10) return `${n} ${few}`
  return `${n} ${many}`
}

export function fmtDuration(months: number, lang: Lang): string {
  const y = Math.floor(months / 12)
  const m = months % 12
  if (lang === 'en') {
    const parts = [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean)
    return parts.join(' ') || '1 mo'
  }
  const parts = [
    y && arCount(y, 'سنة', 'سنتان', 'سنوات', 'سنة'),
    m && arCount(m, 'شهر', 'شهران', 'أشهر', 'شهرًا'),
  ].filter(Boolean)
  return parts.join(' و') || 'شهر'
}

export function fmtPeriod(p: Period, lang: Lang, present: string): string {
  return `${fmtMonth(p.start, lang)} – ${p.end ? fmtMonth(p.end, lang) : present}`
}
