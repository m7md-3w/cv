import type { L } from './types'

export interface SpokenLanguage {
  name: L
  level: L
  /** 0–5 for the small level bar. */
  dots: number
  proof?: L
}

export const languages: readonly SpokenLanguage[] = [
  { name: { en: 'Arabic', ar: 'العربية' }, level: { en: 'Native', ar: 'اللغة الأم' }, dots: 5 },
  {
    name: { en: 'English', ar: 'الإنجليزية' },
    level: { en: 'Upper intermediate (B2)', ar: 'فوق المتوسط (B2)' },
    dots: 4,
    proof: { en: 'EF SET B2 · STEP 86/100', ar: 'EF SET B2 · STEP 86/100' },
  },
]
