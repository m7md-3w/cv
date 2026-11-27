<script setup lang="ts">
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'
import { useTheme } from '@/composables/useTheme'

const { t, lang, toggle: toggleLang } = useLang()
const { theme, toggle: toggleTheme } = useTheme()
// Saved as e.g. Mohammed-Omar-CV-EN-2026-11.pdf; the ?src tells the download counter it came from this button.
const pdfEn = __CV_PDF_EN__
const pdfAr = __CV_PDF_AR__
</script>

<template>
  <!-- Fixed top-right in both languages; every button keeps its size and place. -->
  <div class="controls ctl">
    <button
      class="btn lang"
      :lang="lang === 'ar' ? 'en' : 'ar'"
      :aria-label="t(ui.switchLangLabel)"
      @click="toggleLang"
    >{{ t(ui.switchLang) }}</button>

    <button
      class="btn icon"
      :aria-label="theme === 'dark' ? t(ui.themeLight) : t(ui.themeDark)"
      :title="theme === 'dark' ? t(ui.themeLight) : t(ui.themeDark)"
      @click="toggleTheme"
    >
      <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>

    <!-- Both PDFs are always offered, whatever language the page is in. -->
    <a class="btn primary pdf" href="/cv-en.pdf?src=button" :download="pdfEn" :aria-label="t(ui.pdfEnLabel)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
      </svg>
      <span>{{ t(ui.pdfEn) }}</span>
    </a>
    <a class="btn primary pdf" href="/cv-ar.pdf?src=button" :download="pdfAr" :aria-label="t(ui.pdfArLabel)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
      </svg>
      <span>{{ t(ui.pdfAr) }}</span>
    </a>
  </div>
</template>

<style scoped>
.controls {
  position: fixed;
  top: calc(0.9rem + env(safe-area-inset-top, 0px));
  right: var(--gutter);
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 0.5rem;
  z-index: 40;
}
.lang { width: 5.5rem; }          /* same width for "العربية" and "English" */
.icon { width: 2.25rem; padding: 0; }
.pdf { width: 7rem; }

@media (max-width: 860px) {
  .controls {
    left: var(--gutter);
    padding: 0.5rem;
    margin: -0.5rem;
    border-radius: calc(var(--radius) + 0.5rem);
    background: color-mix(in srgb, var(--bg) 85%, transparent);
    backdrop-filter: blur(8px);
  }
  .lang { width: 4.75rem; }
  .pdf { width: 5.5rem; padding-inline: 0.5rem; }
  .pdf svg { display: none; }
}
</style>
