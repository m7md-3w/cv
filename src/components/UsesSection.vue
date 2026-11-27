<script setup lang="ts">
import { now, uses } from '@/content/uses'
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'

const { t } = useLang()
</script>

<template>
  <div class="grid-2">
    <div v-for="g in uses" :key="g.title.en" class="card txt">
      <h3>{{ t(g.title) }}</h3>
      <ul class="chips" dir="ltr">
        <li v-for="i in g.items" :key="i" class="chip">{{ i }}</li>
      </ul>
    </div>
  </div>
  <div class="now txt">
    <h3>{{ t(ui.now) }}</h3>
    <ul>
      <li v-for="(n, i) in now" :key="i">{{ t(n) }}</li>
    </ul>
  </div>
</template>

<style scoped>
h3 { font-size: 0.95rem; margin-bottom: 0.6rem; }
html[data-lang='ar'] .chips { justify-content: flex-end; }
.now { margin-top: 1.75rem; }
.now ul { margin: 0; padding-inline-start: 1.1rem; }
</style>
