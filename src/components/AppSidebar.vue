<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { sections } from '@/content/sections'
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'
import { useScrollSpy } from '@/composables/useScrollSpy'

const { t } = useLang()
const active = useScrollSpy(sections.map((s) => s.id))
const open = ref(false)

// How far down the page the reader is (0–1); the phone's Sections button fills with it.
const progress = ref(0)
let frame = 0
function measure() {
  frame = 0
  const room = document.documentElement.scrollHeight - innerHeight
  progress.value = room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 1
}
const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
onMounted(() => {
  measure()
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onScroll)
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', onScroll)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <!-- Mobile only: opens the section list. Same corner in both languages. Its background
       fills as you read down the page (from the right in Arabic). -->
  <button
    class="btn nav-toggle ctl"
    :style="{ '--p': progress }"
    :aria-expanded="open"
    aria-controls="sidebar"
    @click="open = !open"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
    <span>{{ t(ui.sections) }}</span>
  </button>

  <nav id="sidebar" class="sidebar" :class="{ open }" :aria-label="t(ui.sections)">
    <ol>
      <li v-for="s in sections" :key="s.id">
        <a
          :href="`#${s.id}`"
          class="txt"
          :class="{ active: active === s.id }"
          :aria-current="active === s.id ? 'location' : undefined"
          @click="open = false"
        >{{ t(s.label) }}</a>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: var(--sidebar-w);
  height: 100dvh;
  padding: 5rem 0 2rem var(--gutter);
  overflow-y: auto;
  background: transparent;
  z-index: 20;
}
ol { list-style: none; margin: 0; padding: 0; border-left: 1px solid var(--border); }
a {
  display: block;
  margin-left: -1px;
  padding: 0.3rem 0.9rem;
  border-left: 2px solid transparent;
  color: var(--muted);
  font-size: 0.9rem;
  text-decoration: none;
  transition: color 0.15s, border-color 0.15s;
}
a:hover { color: var(--text); }
a.active { color: var(--accent); border-left-color: var(--accent); font-weight: 500; }

.nav-toggle { display: none; }

@media (max-width: 860px) {
  .nav-toggle {
    display: inline-flex;
    position: fixed;
    left: var(--gutter);
    bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
    z-index: 31;
    isolation: isolate;
    overflow: hidden;
    gap: 0.55rem;
    min-height: 3rem;
    padding: 0.5rem 1.3rem;
    font-size: 1rem;
    box-shadow: 0 4px 16px rgb(0 0 0 / 0.15);
  }
  .nav-toggle svg { width: 1.3rem; height: 1.3rem; }
  .nav-toggle::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: color-mix(in srgb, var(--accent) 24%, var(--surface));
    transform: scaleX(var(--p, 0));
    transform-origin: left;
  }
  html[data-lang='ar'] .nav-toggle::before { transform-origin: right; }
  .sidebar {
    top: auto;
    bottom: 0;
    width: min(18rem, 80vw);
    height: auto;
    max-height: 70dvh;
    padding: 1.25rem 1rem calc(4.5rem + env(safe-area-inset-bottom, 0px));
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius) var(--radius) 0 0;
    box-shadow: 0 -8px 32px rgb(0 0 0 / 0.18);
    transform: translateY(110%);
    transition: transform 0.2s ease;
    z-index: 30;
  }
  .sidebar.open { transform: none; }
}
</style>
