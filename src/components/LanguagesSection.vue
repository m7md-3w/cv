<script setup lang="ts">
import { languages } from '@/content/languages'
import { useLang } from '@/composables/useLang'

const { t } = useLang()
</script>

<template>
  <div class="grid-2">
    <div v-for="l in languages" :key="l.name.en" class="card txt">
      <div class="head">
        <h3>{{ t(l.name) }}</h3>
        <span class="dots" :aria-label="`${l.dots}/5`" role="img" dir="ltr">
          <span v-for="i in 5" :key="i" :class="{ on: i <= l.dots }" />
        </span>
      </div>
      <p>{{ t(l.level) }}</p>
      <p v-if="l.proof" class="muted proof" dir="ltr">{{ t(l.proof) }}</p>
    </div>
  </div>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
h3 { font-size: 1.05rem; }
p { margin: 0.25rem 0 0; }
.proof { font-size: 0.85rem; }
html[data-lang='ar'] .proof { text-align: right; }
.dots { display: inline-flex; gap: 0.25rem; }
.dots span { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--border); }
.dots span.on { background: var(--accent); }
</style>
