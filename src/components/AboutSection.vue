<script setup lang="ts">
import { about } from '@/content/about'
import { useLang } from '@/composables/useLang'

const { t } = useLang()
</script>

<template>
  <div class="prose txt">
    <p v-for="(p, i) in about" :key="i">{{ t(p) }}</p>
  </div>
</template>
