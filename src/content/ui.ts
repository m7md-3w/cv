import type { L } from './types'

/** Interface strings (buttons, labels). Content lives in the other files. */
export const ui = {
  sections: { en: 'Sections', ar: 'الأقسام' },
  switchLang: { en: 'العربية', ar: 'English' },
  switchLangLabel: { en: 'Switch to Arabic', ar: 'التبديل إلى الإنجليزية' },
  themeLight: { en: 'Light mode', ar: 'الوضع الفاتح' },
  themeDark: { en: 'Dark mode', ar: 'الوضع الداكن' },
  pdfEn: { en: 'PDF · EN', ar: 'PDF · EN' },
  pdfAr: { en: 'PDF · AR', ar: 'PDF · ع' },
  pdfEnLabel: { en: 'Download CV (English PDF)', ar: 'تنزيل السيرة الذاتية (PDF بالإنجليزية)' },
  pdfArLabel: { en: 'Download CV (Arabic PDF)', ar: 'تنزيل السيرة الذاتية (PDF بالعربية)' },
  comingSoon: { en: 'Content coming soon.', ar: 'المحتوى قريبًا.' },

  ai: { en: 'AI', ar: 'الذكاء الاصطناعي' },
  aiIntro: {
    en: 'This site and several of my projects were made with the help of AI tools. Each project says how much, so you know what I did myself.',
    ar: 'صُنع هذا الموقع وعدد من مشاريعي بمساعدة أدوات الذكاء الاصطناعي. كل مشروع يوضّح مقدار تلك المساعدة، لتعرف ما أنجزته بنفسي.',
  },
  featured: { en: 'Featured', ar: 'مميّز' },
  privateRepo: { en: 'Private repo (publishing soon)', ar: 'مستودع خاص (يُنشر قريبًا)' },
  closedRepo: { en: 'Private repo (will not be published)', ar: 'مستودع خاص (لن يُنشر)' },
  status: {
    live: { en: 'Live', ar: 'يعمل' },
    ongoing: { en: 'Ongoing', ar: 'مستمر' },
    unlaunched: { en: 'Not launched', ar: 'لم يُطلق' },
    shelved: { en: 'Shelved', ar: 'متوقف' },
  },
  present: { en: 'Present', ar: 'حتى الآن' },
  earlierStint: { en: 'Earlier stint, same employer', ar: 'فترة سابقة لدى جهة العمل نفسها' },
  languageTests: { en: 'Language tests', ar: 'اختبارات اللغة' },
  courses: { en: 'Courses', ar: 'الدورات' },
  view: { en: 'View', ar: 'عرض' },
  viewLabel: { en: 'View certificate (PDF, opens in a new tab)', ar: 'عرض الشهادة (PDF، في تبويب جديد)' },
  allCerts: { en: 'All certificates, redacted (Google Drive)', ar: 'جميع الشهادات، نسخ محجوبة (Google Drive)' },
  fullCerts: { en: 'Request full copies', ar: 'طلب النسخ الكاملة' },
  certsNote: {
    en: 'Public copies hide my ID numbers, local entity names and family name; nothing else is changed. For full copies, request access and I will approve it.',
    ar: 'النسخ العامة يُحجب فيها رقم الهوية، اسماء بعض الكيانات المحليه واسم العائلة فقط، دون أي تعديل آخر. للنسخ الكاملة اطلب الوصول وسأوافق عليه.',
  },
  now: { en: 'Now', ar: 'حاليًا' },
  footerMade: { en: 'Designed and directed by Mohammed Omar.', ar: 'تصميم وإشراف: محمد عمر.' },
  updated: { en: 'Last updated {date}', ar: 'آخر تحديث {date}' },
  privacy: {
    en: 'Anonymous download counts only: no cookies, no personal data.',
    ar: 'نحسب عدد التنزيلات فقط وبشكل مجهول: بلا ملفات تعريف ارتباط ولا بيانات شخصية.',
  },
  footerAi: {
    en: 'Built in pair-programming sessions with Claude Code by Anthropic.',
    ar: 'بُني في جلسات برمجة ثنائية مع Claude Code من Anthropic.',
  },
} as const

// Every leaf must be a full translation.
type Leaves<T> = T extends L ? T : { [K in keyof T]: Leaves<T[K]> }
const _check: Leaves<typeof ui> = ui
void _check
