<script setup lang="ts">
import { computed } from 'vue'
import AiNote from './AiNote.vue'
import type { Project } from '@/content/projects'
import { ui } from '@/content/ui'
import { useLang } from '@/composables/useLang'

const props = defineProps<{ project: Project }>()
const { t } = useLang()

const tone = { live: 'green', ongoing: 'green', unlaunched: 'amber', shelved: 'grey' } as const
const visibleLinks = computed(() => props.project.links.filter((l) => l.kind !== 'repo' || l.access === 'public'))
// A private repo gets a note instead of a link: publishing soon, or staying private.
const repoNote = computed(() => {
  const hidden = props.project.links.find((l) => l.kind === 'repo' && l.access !== 'public')
  if (!hidden) return null
  return hidden.access === 'closed' ? ui.closedRepo : ui.privateRepo
})
</script>

<template>
  <article :id="`project-${project.id}`" class="card project" :class="{ featured: project.featured }">
    <div class="txt">
      <div class="head">
        <h3>{{ t(project.name) }}</h3>
        <span class="tag" :class="tone[project.status]">{{ t(ui.status[project.status]) }}</span>
        <span v-if="project.featured" class="tag">{{ t(ui.featured) }}</span>
        <span v-if="project.year" class="year muted" dir="ltr">{{ project.year }}</span>
      </div>
      <p class="tagline muted">{{ t(project.tagline) }}</p>
      <ul class="bullets">
        <li v-for="(b, i) in project.bullets" :key="i">{{ t(b) }}</li>
      </ul>
      <ul class="chips" dir="ltr">
        <li v-for="s in project.stack" :key="s" class="chip">{{ s }}</li>
      </ul>
    </div>
    <AiNote v-if="project.ai" :text="project.ai" />
    <div v-if="visibleLinks.length || repoNote" class="links ctl">
      <a
        v-for="l in visibleLinks"
        :key="l.href"
        class="btn"
        :class="{ primary: l.kind === 'live' }"
        :href="l.href"
        v-bind="l.kind === 'section' ? {} : { target: '_blank', rel: 'noopener' }"
      >{{ t(l.label) }}<span aria-hidden="true">↗</span></a>
      <span v-if="repoNote" class="private muted">{{ t(repoNote) }}</span>
    </div>
  </article>
</template>

<style scoped>
.project { display: flex; flex-direction: column; }
.featured { border-color: var(--accent); }
.head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
h3 { font-size: 1.1rem; }
.year { margin-inline-start: auto; font-size: 0.8rem; }
.tagline { margin: 0.25rem 0 0.75rem; }
.bullets { margin: 0 0 1rem; padding-inline-start: 1.1rem; font-size: 0.92rem; }
.bullets li + li { margin-top: 0.35rem; }
html[data-lang='ar'] .chips { justify-content: flex-end; }
.links { margin-top: auto; padding-top: 1rem; align-items: center; }
.private { font-size: 0.8rem; }
</style>
