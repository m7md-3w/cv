<script setup lang="ts">
/**
 * The PDF version: same data as the website, shorter, one plain column.
 * Plain text and standard headings so ATS (applicant tracking systems) can read it.
 */
import { computed, onMounted } from 'vue'
import { summary } from '@/content/about'
import { courses, languageCerts } from '@/content/certificates'
import { education } from '@/content/education'
import { jobs } from '@/content/experience'
import { languages } from '@/content/languages'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { pillars } from '@/content/skills'
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'
import { fmtMonth, fmtPeriod } from '@/composables/format'
import { pl } from './labels'

const { t, lang } = useLang()
document.title = t(pl.title)
document.documentElement.dir = lang.value === 'ar' ? 'rtl' : 'ltr'

const decode = (b64: string) => { try { return atob(b64) } catch { return '' } }
const email = decode(__CONTACT_EMAIL_B64__)
const phone = decode(__CONTACT_WHATSAPP_B64__)
/** +9665XXXXXXXX → +966 5X XXX XXXX */
const phoneShown = phone.replace(/^\+966(\d{2})(\d{3})(\d{4})$/, '+966 $1 $2 $3')
const site = 'cv.3node.net'
const github = profile.github.replace('https://', '')

const updated = __CV_UPDATED__
const version = __CV_VERSION__

// Read by scripts/pdf.mjs and written into the PDF's metadata (Author, Subject, Keywords…).
const meta = {
  author: t(profile.name),
  subject: `${t(profile.title)} · ${t(profile.stack).replace(/ · /g, ', ')}`,
  keywords: 'Linux, Docker, Ansible, Python, FastAPI, Vue, TypeScript, PostgreSQL, Networking, Self-hosting',
  lang: lang.value,
  updated: __CV_UPDATED__,
  version: __CV_VERSION__,
  file: lang.value === 'ar' ? __CV_PDF_AR__ : __CV_PDF_EN__,
}
onMounted(() => {
  for (const [k, v] of Object.entries(meta)) {
    const m = document.createElement('meta')
    m.name = `cv:${k}`
    m.content = v
    document.head.append(m)
  }
})

const skillGroups = pillars.flatMap((p) => p.groups).filter((g) => g.pdf !== false)
const pdfProjects = projects.filter((p) => p.pdf !== false)

/** Courses grouped by issuer: "Yanfaa (2026): A; B; C". */
const courseGroups = computed(() => {
  const out = new Map<string, { issuer: string; years: Set<string>; titles: string[] }>()
  for (const c of courses.filter((c) => c.pdf !== false)) {
    const key = c.issuer.en
    const g = out.get(key) ?? { issuer: t(c.issuer), years: new Set(), titles: [] }
    g.years.add(c.date.slice(0, 4))
    g.titles.push(t(c.title))
    out.set(key, g)
  }
  return [...out.values()].map((g) => ({ ...g, years: [...g.years].sort().join('–') }))
})
</script>

<template>
  <main class="cv">
    <header>
      <h1>{{ t(profile.name) }}</h1>
      <p class="title">{{ t(profile.title) }} <span class="sep">|</span> <bdi dir="ltr">{{ t(profile.stack) }}</bdi></p>
      <p class="contact">
        <a v-if="email" :href="`mailto:${email}`"><bdi dir="ltr">{{ email }}</bdi></a>
        <template v-if="phone"><span class="sep">·</span><a :href="`https://wa.me/${phone.replace(/\D/g, '')}`">WhatsApp <bdi dir="ltr">{{ phoneShown }}</bdi></a></template>
        <span class="sep">·</span><a :href="profile.github"><bdi dir="ltr">{{ github }}</bdi></a>
        <span class="sep">·</span><a :href="`https://${site}`"><bdi dir="ltr">{{ site }}</bdi></a>
      </p>
      <p class="ai-line">{{ t(pl.aiNote) }}</p>
    </header>

    <section>
      <h2>{{ t(pl.summary) }}</h2>
      <p>{{ t(summary) }}</p>
    </section>

    <section>
      <h2>{{ t(pl.skills) }}</h2>
      <ul class="skills">
        <li v-for="g in skillGroups" :key="g.title.en">
          <b>{{ t(g.title) }}:</b> <bdi dir="ltr">{{ g.items.join(', ') }}</bdi>
        </li>
      </ul>
    </section>

    <section>
      <h2>{{ t(pl.experience) }}</h2>
      <div v-for="j in jobs" :key="j.org.en" class="entry">
        <p class="line">
          <span><b>{{ t(j.role) }}</b> · {{ t(j.org) }}</span>
          <span class="when">
            {{ fmtPeriod(j.periods[0]!, lang, t(ui.present)) }}<template v-if="j.periods.length > 1">
              ({{ t(pl.also) }} {{ j.periods.slice(1).map((p) => fmtPeriod(p, lang, t(ui.present))).join(', ') }})</template>
          </span>
        </p>
        <ul>
          <li v-for="(b, i) in j.bullets" :key="i">{{ t(b) }}</li>
        </ul>
        <p v-if="j.note" class="note">{{ t(j.note) }}</p>
      </div>
    </section>

    <section>
      <h2>{{ t(pl.projects) }}</h2>
      <div v-for="p in pdfProjects" :key="p.id" class="entry">
        <p class="line">
          <span>
            <b>{{ t(p.name) }}</b> · {{ t(p.tagline) }}
            <template v-for="l in p.links.filter((l) => l.kind === 'live')" :key="l.href">
              · <a :href="l.href"><bdi dir="ltr">{{ l.href.replace('https://', '') }}</bdi></a>
            </template>
          </span>
          <span v-if="p.year" class="when"><bdi dir="ltr">{{ p.year }}</bdi></span>
        </p>
        <ul>
          <li v-for="(b, i) in p.bullets.slice(0, 3)" :key="i">{{ t(b) }}</li>
          <li v-if="p.ai" class="ai">{{ t(ui.ai) }}: {{ t(p.ai) }}</li>
        </ul>
        <p class="stack"><bdi dir="ltr">{{ p.stack.join(' · ') }}</bdi></p>
      </div>
    </section>

    <section>
      <h2>{{ t(pl.education) }}</h2>
      <p class="line">
        <span><b>{{ t(education.title) }}</b> · {{ t(education.track) }} · {{ t(education.grade) }}</span>
        <span class="when">{{ education.year }}</span>
      </p>
    </section>

    <section>
      <h2>{{ t(pl.courses) }}</h2>
      <ul>
        <li v-for="c in languageCerts" :key="c.date">
          <b>{{ t(c.title) }}</b> · {{ t(c.issuer) }}<template v-if="c.score"> · {{ t(c.score) }}</template> · {{ fmtMonth(c.date.slice(0, 7), lang) }}
        </li>
        <li v-for="g in courseGroups" :key="g.issuer">
          <b>{{ g.issuer }} ({{ g.years }}):</b> {{ g.titles.join(lang === 'ar' ? '، ' : '; ') }}
        </li>
      </ul>
    </section>

    <section>
      <h2>{{ t(pl.languages) }}</h2>
      <p>
        <template v-for="(l, i) in languages" :key="l.name.en">
          <span v-if="i" class="sep">·</span>
          <b>{{ t(l.name) }}:</b> {{ t(l.level) }}<template v-if="l.proof"> (<bdi dir="ltr">{{ t(l.proof) }}</bdi>)</template>
        </template>
      </p>
    </section>

    <footer>
      <span>{{ t(pl.site) }}: <a :href="`https://${site}`"><bdi dir="ltr">{{ site }}</bdi></a></span>
      <span>{{ t(pl.updated) }}: {{ fmtMonth(updated.slice(0, 7), lang) }} · {{ t(pl.version) }} <bdi dir="ltr">{{ version }}</bdi></span>
    </footer>
  </main>
</template>

<style>
@page { size: A4; margin: 13mm 14mm 12mm; }
html { background: #fff; }
body {
  margin: 0;
  color: #1b1d1f;
  font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif;
  font-size: 9.6pt;
  line-height: 1.38;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
a { color: inherit; text-decoration: none; }
.cv { max-width: 182mm; margin: 0 auto; }
header { margin-bottom: 3.5mm; }
h1 { margin: 0; font-size: 20pt; line-height: 1.15; }
.title { margin: 1mm 0 0; font-size: 11pt; font-weight: 500; }
.contact { margin: 1.2mm 0 0; color: #444; font-size: 9pt; }
.sep { margin-inline: 1.6mm; color: #999; }
section { margin-top: 3.2mm; }
h2 {
  margin: 0 0 1.4mm;
  padding-bottom: 0.6mm;
  border-bottom: 0.6pt solid #0f766e;
  color: #0f766e;
  font-size: 10.2pt;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
html[dir='rtl'] h2 { letter-spacing: 0; font-size: 11pt; }
p { margin: 0; }
ul { margin: 0.6mm 0 0; padding-inline-start: 4.5mm; }
li { margin: 0.35mm 0; }
.skills { padding: 0; list-style: none; }
.entry { margin-bottom: 2.2mm; break-inside: avoid; }
.line { display: flex; justify-content: space-between; gap: 4mm; }
.when { flex: none; color: #555; white-space: nowrap; }
.note, .stack { margin-top: 0.4mm; color: #555; font-size: 8.6pt; }
.ai { color: #0f766e; }
.ai-line { margin: 1mm 0 0; color: #0f766e; font-size: 8.8pt; }
footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1mm 4mm; margin-top: 4mm; padding-top: 1.5mm; border-top: 0.4pt solid #ddd; color: #666; font-size: 8.4pt; }
</style>
