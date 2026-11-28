import type { L } from '@/content/types'

/** Standard CV headings: what ATS parsers look for. */
export const pl = {
  summary: { en: 'Summary', ar: 'نبذة مختصرة' },
  skills: { en: 'Skills', ar: 'المهارات' },
  experience: { en: 'Experience', ar: 'الخبرة العملية' },
  projects: { en: 'Projects', ar: 'المشاريع' },
  education: { en: 'Education', ar: 'التعليم' },
  courses: { en: 'Courses & certifications', ar: 'الدورات والشهادات' },
  languages: { en: 'Languages', ar: 'اللغات' },
  also: { en: 'also', ar: 'وكذلك' },
  site: { en: 'Full interactive CV, live homelab map and certificates', ar: 'السيرة الكاملة التفاعلية وخريطة المختبر الحية والشهادات' },
  aiNote: { en: '✦ Heavy AI user: each project states how AI was used.', ar: '✦ أستخدم الذكاء الاصطناعي بكثافة، وكل مشروع يوضّح دوره فيه.' },
  title: { en: 'Mohammed Omar · CV', ar: 'محمد عمر · السيرة الذاتية' },
  updated: { en: 'Last updated', ar: 'آخر تحديث' },
  version: { en: 'version', ar: 'الإصدار' },
} as const satisfies Record<string, L>
