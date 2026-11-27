<script setup lang="ts">
import type { L } from '@/content/types'
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'

defineProps<{ text: L }>()
const { t } = useLang()
</script>

<template>
  <p class="ai-note txt"><b>✦ {{ t(ui.ai) }}</b><span>{{ t(text) }}</span></p>
</template>
