<script setup lang="ts">
import { education } from '@/content/education'
import CertPreview from './CertPreview.vue'
import { useLang } from '@/composables/useLang'

const { t } = useLang()
</script>

<template>
  <div class="card edu txt">
    <div class="head">
      <h3>{{ t(education.title) }}</h3>
      <span class="muted" dir="ltr">{{ education.year }}</span>
    </div>
    <p class="muted">{{ t(education.track) }}</p>
    <p class="grade">{{ t(education.grade) }}</p>
    <div class="links ctl">
      <CertPreview :file="education.file" :title="t(education.title)" />
    </div>
  </div>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
h3 { font-size: 1.05rem; }
p { margin: 0.25rem 0 0; }
.grade { font-weight: 600; color: var(--accent); }
</style>
