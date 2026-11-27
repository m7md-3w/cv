<script setup lang="ts">
import type { SectionDef } from '@/content/types'
import { useLang } from '@/composables/useLang'

defineProps<{ section: SectionDef }>()
const { t } = useLang()
</script>

<template>
  <section :id="section.id" class="section" :aria-labelledby="`${section.id}-h`">
    <h2 :id="`${section.id}-h`" class="txt">{{ t(section.label) }}</h2>
    <slot />
  </section>
</template>
