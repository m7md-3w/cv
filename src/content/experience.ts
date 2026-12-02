import type { L, Period } from './types'

export interface Job {
  role: L
  org: L
  /** Newest first. The first period is the main one; others are earlier stints. */
  periods: readonly Period[]
  bullets: readonly L[]
  note?: L
}

export const jobs: readonly Job[] = [
  {
    role: { en: 'Cashier', ar: 'محاسب' },
    org: {
      en: 'Nakhat Al-Shawaya Restaurant (Manabe Al-Hemam Co.)',
      ar: 'مطعم نكهة الشواية (شركة منابع الهمم)',
    },
    periods: [
      { start: '2023-07', end: null },
      { start: '2021-12', end: '2022-02' },
    ],
    bullets: [
      {
        en: 'Ran the point-of-sale system: took orders and payments and handed orders to customers.',
        ar: 'إدارة نظام نقاط البيع: استلام الطلبات والمدفوعات وتسليم الطلبات للعملاء.',
      },
      {
        en: 'Served customers directly whenever my colleagues were busy.',
        ar: 'خدمة العملاء مباشرةً كلما انشغل زملائي.',
      },
      {
        en: 'Helped with deliveries when needed, beyond my role.',
        ar: 'المساعدة في التوصيل عند الحاجة، خارج نطاق مهامي.',
      },
      {
        en: "Made a first-look website template for the restaurant at the owners' request, outside my role.",
        ar: 'أعددت نموذجًا أوليًا لموقع المطعم بطلب من المُلّاك، خارج نطاق عملي.',
      },
    ],
    note: { en: 'Registered with GOSI', ar: 'مسجَّل في التأمينات الاجتماعية' },
  },
]
