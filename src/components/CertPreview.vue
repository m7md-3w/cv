<script setup lang="ts">
/** "View" button with a hover/focus preview of the certificate's first page (desktop). */
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'

defineProps<{ file: string; title: string }>()
const { t } = useLang()
</script>

<template>
  <span class="pv-wrap ctl">
    <a
      class="btn view"
      :href="`/certificates/${file}`"
      target="_blank"
      rel="noopener"
      :aria-label="`${t(ui.viewLabel)}: ${title}`"
    >{{ t(ui.view) }}</a>
    <!-- display:none until hovered, so lazy images aren't downloaded until needed -->
    <img
      class="pv card"
      :src="`/certificates/thumbs/${file.replace(/\.pdf$/, '.jpg')}`"
      alt=""
      loading="lazy"
      decoding="async"
      width="220"
    />
  </span>
</template>

<style scoped>
.pv-wrap { position: relative; display: inline-flex; }
.view { min-height: 1.9rem; font-size: 0.8rem; }
.pv {
  display: none;
  position: absolute;
  right: calc(100% + 0.75rem);
  top: 50%;
  z-index: 25;
  width: 220px;
  height: auto;
  padding: 0;
  transform: translateY(-50%);
  box-shadow: 0 12px 40px rgb(0 0 0 / 0.22);
  pointer-events: none;
}
@media (hover: hover) and (pointer: fine) {
  /* scoped CSS only tags the last part (.pv), so the row classes from the parent still match */
  .cert:hover .pv,
  .edu:hover .pv,
  .pv-wrap:focus-within .pv { display: block; }
}
</style>
