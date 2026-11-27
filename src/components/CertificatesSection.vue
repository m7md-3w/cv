<script setup lang="ts">
import { certsDrive, courses, languageCerts } from '@/content/certificates'
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'
import { fmtDate } from '@/composables/format'

const { t, lang } = useLang()
const groups = [
  { title: ui.languageTests, items: languageCerts },
  { title: ui.courses, items: courses },
]
</script>

<template>
  <div v-for="g in groups" :key="g.title.en" class="group">
    <h3 class="txt">{{ t(g.title) }}</h3>
    <ul class="certs">
      <li v-for="c in g.items" :key="c.date + c.title.en" class="cert txt">
        <span class="date muted">{{ fmtDate(c.date, lang) }}</span>
        <span class="name">{{ t(c.title) }}</span>
        <span class="issuer muted">{{ t(c.issuer) }}</span>
        <span v-if="c.score" class="score">{{ t(c.score) }}</span>
        <a
          v-if="c.file"
          class="btn view ctl"
          :href="`/certificates/${c.file}`"
          target="_blank"
          rel="noopener"
          :aria-label="`${t(ui.viewLabel)}: ${t(c.title)}`"
        >{{ t(ui.view) }}</a>
      </li>
    </ul>
  </div>
  <div class="links ctl">
    <a class="btn" :href="certsDrive" target="_blank" rel="noopener">{{ t(ui.allCerts) }}<span aria-hidden="true">↗</span></a>
  </div>
</template>

<style scoped>
.group + .group { margin-top: 1.75rem; }
h3 { font-size: 0.95rem; margin-bottom: 0.5rem; }
.certs { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--border); }
.cert {
  display: grid;
  grid-template-columns: 7.5rem 1fr auto 4.5rem;
  gap: 0.15rem 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--border);
  font-size: 0.92rem;
}
.date { font-size: 0.82rem; grid-row: span 2; padding-top: 0.1rem; }
.name { font-weight: 500; }
.issuer { grid-column: 2; font-size: 0.82rem; }
.score { grid-column: 3; grid-row: 1 / span 2; align-self: center; font-weight: 600; color: var(--accent); font-size: 0.85rem; }
.view { grid-column: 4; grid-row: 1 / span 2; align-self: center; min-height: 1.9rem; font-size: 0.8rem; }
@media (max-width: 520px) {
  .cert { grid-template-columns: 1fr; }
  .date, .issuer, .score, .view { grid-column: auto; grid-row: auto; }
  .view { justify-self: start; }
}
</style>
