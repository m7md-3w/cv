import type { L } from './types'

export const education = {
  title: { en: 'High School Diploma', ar: 'شهادة إتمام المرحلة الثانوية' },
  track: { en: 'General Track (مسار مشترك)', ar: 'المسار المشترك' },
  year: '2021',
  grade: { en: 'GPA 84.95% · Very Good', ar: 'المعدل 84.95% · جيد جدًا' },
  file: 'high-school.pdf',
} as const satisfies Record<string, L | string>
