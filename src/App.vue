<script setup lang="ts">
import type { Component } from 'vue'
import AboutSection from '@/components/AboutSection.vue'
import AppControls from '@/components/AppControls.vue'
import AppFooter from '@/components/AppFooter.vue'
import AppSidebar from '@/components/AppSidebar.vue'
import CertificatesSection from '@/components/CertificatesSection.vue'
import CvSection from '@/components/CvSection.vue'
import EducationSection from '@/components/EducationSection.vue'
import ExperienceSection from '@/components/ExperienceSection.vue'
import HomelabSection from '@/components/HomelabSection.vue'
import IntroSection from '@/components/IntroSection.vue'
import LanguagesSection from '@/components/LanguagesSection.vue'
import ProjectsSection from '@/components/ProjectsSection.vue'
import SkillsSection from '@/components/SkillsSection.vue'
import UsesSection from '@/components/UsesSection.vue'
import { sections } from '@/content/sections'
import type { SectionId } from '@/content/types'

const body: Record<Exclude<SectionId, 'intro'>, Component> = {
  about: AboutSection,
  skills: SkillsSection,
  homelab: HomelabSection,
  projects: ProjectsSection,
  experience: ExperienceSection,
  certificates: CertificatesSection,
  education: EducationSection,
  languages: LanguagesSection,
  uses: UsesSection,
}
const rest = sections.filter((s): s is typeof s & { id: Exclude<SectionId, 'intro'> } => s.id !== 'intro')
</script>

<template>
  <AppControls />
  <AppSidebar />
  <main class="page">
    <IntroSection />
    <CvSection v-for="s in rest" :key="s.id" :section="s">
      <component :is="body[s.id]" />
    </CvSection>
    <AppFooter />
  </main>
</template>
