import { same, type L } from './types'

export interface Certificate {
  date: string // YYYY-MM-DD
  title: L
  issuer: L
  score?: L
  /** File name in public/certificates/ (redacted copies only). Added in Phase 5. */
  file?: string
  pdf?: boolean
}

const yanfaa: L = { en: 'Yanfaa', ar: 'منصة ينفع' }

/** Newest first within each group. */
export const languageCerts: readonly Certificate[] = [
  {
    date: '2025-09-17',
    title: same('EF SET English Certificate'),
    issuer: same('EF Standard English Test'),
    score: { en: '60/100 · B2 Upper Intermediate', ar: '60/100 · B2 فوق المتوسط' },
    file: 'ef-set.pdf',
  },
  {
    date: '2023-06-18',
    title: { en: 'STEP English Proficiency Test', ar: 'اختبار كفايات اللغة الإنجليزية STEP' },
    issuer: { en: 'National Center for Assessment (Qiyas)', ar: 'المركز الوطني للقياس (قياس)' },
    score: same('86/100'),
    file: 'step.pdf',
  },
]

export const courses: readonly Certificate[] = [
  { date: '2026-11-27', title: { en: 'UI/UX Design Fundamentals', ar: 'تصميم أساسيات UI/UX' }, issuer: yanfaa, file: 'ui-ux.pdf' },
  { date: '2026-11-26', title: same('CSS'), issuer: yanfaa, file: 'css.pdf' },
  { date: '2026-11-20', title: same('HTML'), issuer: yanfaa, file: 'html.pdf' },
  { date: '2026-11-14', title: { en: 'Data Analysis with Python', ar: 'تحليل البيانات باستخدام بايثون' }, issuer: yanfaa, file: 'python-data-analysis.pdf' },
  { date: '2026-11-12', title: { en: 'Data Visualization with Python', ar: 'عرض البيانات باستخدام البايثون' }, issuer: yanfaa, file: 'python-data-visualization.pdf' },
  { date: '2026-11-11', title: same('Networking Fundamentals'), issuer: yanfaa, file: 'networking-fundamentals.pdf' },
  { date: '2026-11-10', title: same('UNIX/Linux Essentials'), issuer: yanfaa, file: 'linux-essentials.pdf' },
  { date: '2026-10-11', title: { en: 'Database Programming with MySQL', ar: 'برمجة قواعد البيانات MySQL' }, issuer: yanfaa, file: 'mysql.pdf' },
  {
    date: '2026-10-11',
    title: { en: 'Workplace Accessibility for People with Disabilities', ar: 'الوصول الشامل في مواقع العمل لذوي الإعاقة' },
    issuer: { en: 'Doroob (HRDF)', ar: 'دروب (صندوق تنمية الموارد البشرية)' },
    file: 'workplace-accessibility.pdf',
    pdf: false,
  },
  { date: '2026-10-08', title: { en: 'Python Fundamentals for Data Analysis', ar: 'أساسيات البايثون لتحليل البيانات' }, issuer: yanfaa, file: 'python-fundamentals.pdf' },
]

/** Public folder: redacted copies. */
export const certsDrive = 'https://drive.google.com/drive/folders/1CxfJ0u4CE8aA8JmvqDKSIQepEeC3vd9v?usp=sharing'
/** Restricted folder: full copies. Drive shows visitors a "Request access" page. */
export const certsFull = 'https://drive.google.com/drive/folders/1WuKYOQzQkME6_bVBuGuqOhW7CsRP-t4h?usp=sharing'
