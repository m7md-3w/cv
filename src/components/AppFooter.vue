<script setup lang="ts">
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'
import { fmtMonth } from '@/composables/format'

const { t, lang } = useLang()
const date = (l: typeof lang.value) => fmtMonth(__CV_UPDATED__.slice(0, 7), l)
const version = __CV_VERSION__
</script>

<template>
  <footer class="footer txt">
    <p>{{ t(ui.footerMade) }}</p>
    <p><span class="spark" aria-hidden="true">✦</span> {{ t(ui.footerAi) }}</p>
    <p class="small">{{ t(ui.updated).replace('{date}', date(lang)) }} · <bdi dir="ltr">{{ version }}</bdi></p>
    <p class="small">{{ t(ui.privacy) }}</p>
  </footer>
</template>

<style scoped>
.footer { margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.85rem; }
p { margin: 0.2rem 0; }
.small { font-size: 0.78rem; opacity: 0.85; }
.spark { color: var(--accent); }
</style>
