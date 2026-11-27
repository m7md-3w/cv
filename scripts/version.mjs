// The CV's version = the last commit that changed its CONTENT (texts, PDF layout, certificates).
// Build-only changes and the daily rebuild don't count, so "Last updated" never lies.
import { execSync } from 'node:child_process'

const CONTENT = ['src/content', 'src/print', 'public/certificates']

export function cvVersion() {
  try {
    const [updated, commit] = execSync(`git log -1 --format=%cs%n%h -- ${CONTENT.join(' ')}`, { encoding: 'utf8' })
      .trim()
      .split('\n')
    if (updated && commit) return { updated, commit, id: `${updated} · ${commit}` }
  } catch { /* not a git checkout */ }
  const updated = new Date().toISOString().slice(0, 10)
  return { updated, commit: 'dev', id: `${updated} · dev` }
}

/** Mohammed-Omar-CV-EN-2026-11.pdf */
export const pdfFileName = (lang, updated) => `Mohammed-Omar-CV-${lang.toUpperCase()}-${updated.slice(0, 7)}.pdf`
