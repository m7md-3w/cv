<script setup lang="ts">
import { pillars } from '@/content/skills'
import { useLang } from '@/composables/useLang'

const { t } = useLang()
</script>

<template>
  <div class="pillars">
    <div v-for="p in pillars" :key="p.title.en" class="pillar">
      <h3 class="txt"><span aria-hidden="true">{{ p.icon }}</span> {{ t(p.title) }}</h3>
      <div class="grid-2">
        <div v-for="g in p.groups" :key="g.title.en" class="card group txt">
          <h4>{{ t(g.title) }}</h4>
          <ul class="chips" dir="ltr">
            <li v-for="i in g.items" :key="i" class="chip">{{ i }}</li>
          </ul>
          <a v-if="g.evidence" class="evidence" :href="g.evidence.href">{{ t(g.evidence.label) }} →</a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pillars { display: grid; gap: 2rem; }
h3 { font-size: 1.15rem; margin-bottom: 0.75rem; }
h4 { font-size: 0.95rem; margin: 0 0 0.6rem; }
html[data-lang='ar'] .chips { justify-content: flex-end; }
.evidence { display: inline-block; margin-top: 0.75rem; font-size: 0.85rem; text-decoration: none; }
.evidence:hover { text-decoration: underline; }
html[data-lang='ar'] .evidence { unicode-bidi: plaintext; }
</style>
