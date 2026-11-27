<script setup lang="ts">
import ProjectCard from './ProjectCard.vue'
import { projects } from '@/content/projects'
</script>

<template>
  <div class="projects">
    <ProjectCard v-for="p in projects" :key="p.id" :project="p" />
  </div>
</template>

<style scoped>
.projects { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); }
.projects > :first-child { grid-column: 1 / -1; }
</style>
