<script setup lang="ts">
import AiNote from './AiNote.vue'
import HomelabMap from './HomelabMap.vue'
import { homelab } from '@/content/homelab'
import { useLang } from '@/composables/useLang'

const { t } = useLang()
</script>

<template>
  <div class="prose txt"><p>{{ t(homelab.intro) }}</p></div>
  <div class="grid-2 highlights">
    <div v-for="h in homelab.highlights" :key="h.title.en" class="card txt">
      <h3>{{ t(h.title) }}</h3>
      <p class="muted">{{ t(h.text) }}</p>
    </div>
  </div>
  <p class="txt muted note">{{ t(homelab.mapNote) }}</p>
  <HomelabMap />
  <AiNote :text="homelab.ai" />
</template>

<style scoped>
.highlights { margin-top: 1.5rem; }
h3 { font-size: 0.95rem; margin-bottom: 0.35rem; }
.card p { margin: 0; font-size: 0.9rem; }
.note { margin: 1.5rem 0 0.75rem; font-size: 0.9rem; }
</style>
