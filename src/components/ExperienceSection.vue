<script setup lang="ts">
import { computed } from 'vue'
import { jobs } from '@/content/experience'
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'
import { fmtDuration, fmtPeriod, monthsBetween, nowYm } from '@/composables/format'

const { t, lang } = useLang()
const today = nowYm()

// Timeline axis: from the first year on record to now. Always left → right (time),
// in both languages, like the map: orientation is layout, not text.
const first = computed(() => jobs.flatMap((j) => j.periods.map((p) => p.start)).sort()[0] ?? today)
const startYear = computed(() => Number(first.value.slice(0, 4)))
const axisStart = computed(() => `${startYear.value}-01`)
const total = computed(() => monthsBetween(axisStart.value, today))
const years = computed(() => {
  const out: number[] = []
  for (let y = startYear.value; y <= Number(today.slice(0, 4)); y++) out.push(y)
  return out
})
const pos = (start: string, end: string | null) => {
  const left = (monthsBetween(axisStart.value, start) - 1) / total.value
  const width = monthsBetween(start, end ?? today) / total.value
  return { left: `${left * 100}%`, width: `${Math.max(width * 100, 1.2)}%` }
}
</script>

<template>
  <article v-for="job in jobs" :key="job.org.en" class="card job">
    <div class="txt">
      <div class="head">
        <h3>{{ t(job.role) }}</h3>
        <span v-if="job.note" class="tag green">{{ t(job.note) }}</span>
      </div>
      <p class="org muted">{{ t(job.org) }}</p>
    </div>

    <div class="timeline ctl" role="img" :aria-label="job.periods.map((p) => fmtPeriod(p, lang, t(ui.present))).join(', ')">
      <div class="track">
        <span
          v-for="(p, i) in job.periods"
          :key="p.start"
          class="seg"
          :class="{ main: i === 0 }"
          :style="pos(p.start, p.end)"
        />
      </div>
      <div class="years">
        <span v-for="y in years" :key="y" :style="{ left: `${((monthsBetween(axisStart, `${y}-01`) - 1) / total) * 100}%` }">{{ y }}</span>
      </div>
    </div>

    <ul class="periods txt">
      <li v-for="(p, i) in job.periods" :key="p.start">
        <span class="dot" :class="{ main: i === 0 }" aria-hidden="true" />
        <b>{{ fmtPeriod(p, lang, t(ui.present)) }}</b>
        <span class="muted"> · {{ fmtDuration(monthsBetween(p.start, p.end ?? today), lang) }}</span>
        <span v-if="i > 0" class="muted"> · {{ t(ui.earlierStint) }}</span>
      </li>
    </ul>

    <ul class="bullets txt">
      <li v-for="(b, i) in job.bullets" :key="i">{{ t(b) }}</li>
    </ul>
  </article>
</template>

<style scoped>
.head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
h3 { font-size: 1.1rem; }
.org { margin: 0.2rem 0 0; }
.timeline { margin: 1.25rem 0 0.5rem; }
.track { position: relative; height: 0.6rem; border-radius: 999px; background: var(--border); }
.seg { position: absolute; top: 0; bottom: 0; border-radius: 999px; background: color-mix(in srgb, var(--accent) 45%, transparent); }
.seg.main { background: var(--accent); }
.years { position: relative; height: 1.4rem; font-size: 0.72rem; color: var(--muted); }
.years span { position: absolute; top: 0.3rem; transform: translateX(-50%); }
.years span:first-child { transform: none; }
.periods { list-style: none; margin: 0.5rem 0 1rem; padding: 0; font-size: 0.9rem; }
.periods li + li { margin-top: 0.2rem; }
.dot { display: inline-block; width: 0.6rem; height: 0.6rem; margin-inline-end: 0.45rem; border-radius: 50%; background: color-mix(in srgb, var(--accent) 45%, transparent); }
.dot.main { background: var(--accent); }
.bullets { margin: 0; padding-inline-start: 1.1rem; font-size: 0.92rem; }
.bullets li + li { margin-top: 0.3rem; }
</style>
