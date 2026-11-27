import type { SectionDef } from './types'

/** Order here = order on the page and in the sidebar. */
export const sections: readonly SectionDef[] = [
  { id: 'intro', label: { en: 'Intro', ar: 'مقدمة' } },
  { id: 'about', label: { en: 'About', ar: 'نبذة' } },
  { id: 'skills', label: { en: 'Skills', ar: 'المهارات' } },
  { id: 'homelab', label: { en: 'Homelab', ar: 'المختبر المنزلي' } },
  { id: 'projects', label: { en: 'Projects', ar: 'المشاريع' } },
  { id: 'experience', label: { en: 'Experience', ar: 'الخبرة' } },
  { id: 'certificates', label: { en: 'Certificates & courses', ar: 'الشهادات والدورات' } },
  { id: 'education', label: { en: 'Education', ar: 'التعليم' } },
  { id: 'languages', label: { en: 'Languages', ar: 'اللغات' } },
  { id: 'uses', label: { en: 'Tools I use', ar: 'أدواتي' } },
]
