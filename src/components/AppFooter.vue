<script setup lang="ts">
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'

const { t } = useLang()
</script>

<template>
  <footer class="footer txt">
    <p>{{ t(ui.footerMade) }}</p>
    <p><span class="spark" aria-hidden="true">✦</span> {{ t(ui.footerAi) }}</p>
  </footer>
</template>

<style scoped>
.footer { margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.85rem; }
p { margin: 0.2rem 0; }
.spark { color: var(--accent); }
</style>
