<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { profile } from '@/content/profile'
import { ui } from '@/content/ui'
import AiNote from './AiNote.vue'
import { useLang } from '@/composables/useLang'

const { t } = useLang()

// Decoded only in the browser, so the address isn't in the page's HTML.
const email = ref('')
onMounted(() => {
  try { email.value = atob(__CONTACT_EMAIL_B64__) } catch { /* not configured */ }
})
</script>

<template>
  <section id="intro" class="section intro" aria-labelledby="intro-h">
    <div class="txt">
      <h1 id="intro-h">{{ t(profile.name) }}</h1>
      <p class="title">{{ t(profile.title) }}</p>
      <p class="stack" dir="ltr">{{ t(profile.stack) }}</p>
      <p class="headline">{{ t(profile.headline) }}</p>
      <AiNote :text="ui.aiIntro" class="intro-ai" />
    </div>
    <div class="contacts ctl">
      <a v-if="email" class="btn" :href="`mailto:${email}`">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
        </svg>
        <span>{{ email }}</span>
      </a>
      <a class="btn" :href="profile.github" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7c-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
        </svg>
        <span>{{ profile.githubHandle }}</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.intro { padding-top: 2rem; }
h1 { font-size: clamp(2rem, 5vw, 2.8rem); font-weight: 700; }
.title { margin: 0.4rem 0 0; font-size: 1.2rem; font-weight: 500; }
.stack { margin: 0.25rem 0 0; color: var(--muted); font-family: var(--mono); font-size: 0.85rem; }
html[data-lang='ar'] .stack { text-align: right; }
.headline { margin: 1.5rem 0 0; max-width: 40rem; font-size: 1.1rem; color: var(--muted); }
.intro-ai { margin-top: 1.1rem; max-width: 40rem; }
.contacts { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.75rem; }
</style>
