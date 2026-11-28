import type { L } from './types'

/** Shape of public.json, written hourly by the homelab's snapshot role. */
export type NodeStatus = 'up' | 'degraded' | 'down' | 'unknown'
export interface MapNode {
  id: string
  kind: 'external' | 'device' | 'host' | 'service'
  label: string
  tech?: string
  category?: string
  description?: string
  host?: string
  status?: NodeStatus
  since?: string
}
export interface Snapshot {
  schema: number
  generated_at: string
  summary: Partial<Record<NodeStatus, number>>
  nodes: MapNode[]
  links: { from: string; to: string }[]
}

/**
 * Arabic for the map. The server's catalog is English; these fill in the other language.
 * A node missing here falls back to English, so a new service never breaks the map.
 */
export const arNodes: Record<string, { label: string; description?: string }> = {
  internet: { label: 'الإنترنت' },
  router: { label: 'الراوتر', description: 'بوابة المنزل. لا منافذ واردة: مزوّد الخدمة يضعه خلف NAT على مستوى الشبكة.' },
  optiplex: { label: 'الخادم المنزلي', description: 'يشغّل جميع الخدمات، ومُعدّ عبر Ansible من Git.' },
  workstation: { label: 'محطة العمل', description: 'جهازي اليومي ومضيف بث الألعاب.' },
  printer: { label: 'الطابعة', description: 'الطابعة المستخدمة في المنزل.' },
  switch: { label: 'مبدّل الشبكة', description: 'مبدّل شبكة مُدار بسرعة 2.5 جيجابت/ث، يُدار عبر واجهة ويب. الطراز: HC-SWTGW218AS' },
  cloudflared: { label: 'نفق آمن', description: 'ينشر تطبيقات مختارة عبر نفق صادر، دون فتح أي منافذ في المنزل.' },
  nginx: { label: 'الوكيل العكسي', description: 'يوجّه كل نطاق إلى تطبيقه عبر IPv6 مباشرة (حين يسمح المزوّد)، ويمرّر بث الألعاب.' },
  pihole: { label: 'DNS وحجب الإعلانات', description: 'يحجب الإعلانات والمتتبعات لكل أجهزة الشبكة.' },
  ddclient: { label: 'DNS الديناميكي', description: 'يُبقي عنوان IPv6 العام للمنزل محدّثًا في DNS.' },
  jellyfin: { label: 'بث الأفلام والمسلسلات', description: 'أفلام ومسلسلات مستضافة ذاتيًا، تُبث إلى أي جهاز.' },
  navidrome: { label: 'بث الموسيقى', description: 'مكتبة موسيقى شخصية متوافقة مع Subsonic.' },
  immich: { label: 'نسخ احتياطي للصور والفيديو', description: 'نسخ احتياطي للجوال مع التعرف على الوجوه والبحث الذكي.' },
  paperless: { label: 'أرشيف المستندات', description: 'تتحول المستندات الممسوحة إلى ملفات PDF قابلة للبحث ومصنّفة عبر OCR.' },
  seafile: { label: 'مزامنة الملفات ومشاركتها', description: 'مزامنة على طريقة Dropbox بين الأجهزة.' },
  samba: { label: 'مجلدات الشبكة المشتركة', description: 'أقراص مشتركة لشبكة المنزل.' },
  homeassistant: { label: 'مركز المنزل الذكي', description: 'أتمتة ولوحات تحكم لأجهزة المنزل.' },
  mariadb: { label: 'قاعدة بيانات SQL مشتركة', description: 'خادم قواعد بيانات للتطبيقات والمشاريع الشخصية.' },
  semaphore: { label: 'البنية التحتية كأكواد', description: 'إعدادات الخادم في Git، ومهمة ليلية تتحقق من عدم الانحراف.' },
  coroot: { label: 'المراقبة وخريطة الخدمات', description: 'مقاييس وسجلات وخريطة اعتماديات حية، تُحفظ 3 أيام.' },
  dashbot: { label: 'Dashbot', description: 'تطبيق متكامل يعرض إحصاءات نمو مستخدمي Discord، مع واجهة كاملة على dash.3node.net' },
}

export const arCategories: Record<string, string> = {
  'Edge & networking': 'الشبكة والحافة',
  Media: 'الوسائط',
  'Files & documents': 'الملفات والمستندات',
  'Home automation': 'المنزل الذكي',
  Data: 'البيانات',
  Operations: 'التشغيل',
  'Personal projects': 'مشاريع شخصية',
}

export const mapUi = {
  status: {
    up: { en: 'Up', ar: 'يعمل' },
    degraded: { en: 'Degraded', ar: 'متعثّر' },
    down: { en: 'Down', ar: 'متوقف' },
    unknown: { en: 'Unknown', ar: 'غير معروف' },
  },
  summary: { en: '{up} of {total} services up', ar: '{up} من {total} خدمة تعمل' },
  updated: { en: 'updated {when}', ar: 'آخر تحديث {when}' },
  live: { en: 'Live', ar: 'مباشر' },
  lastSeen: { en: 'Server unreachable, showing the last snapshot', ar: 'تعذّر الوصول إلى الخادم، تُعرض آخر لقطة' },
  upFor: { en: 'Up for {d}', ar: 'يعمل منذ {d}' },
  hint: { en: 'Select a box to see what it does.', ar: 'اختر مربعًا لمعرفة وظيفته.' },
  zoomIn: { en: 'Zoom in', ar: 'تكبير' },
  zoomOut: { en: 'Zoom out', ar: 'تصغير' },
  full: { en: 'Full screen', ar: 'ملء الشاشة' },
  exitFull: { en: 'Exit full screen', ar: 'الخروج من ملء الشاشة' },
  network: { en: 'Network', ar: 'الشبكة' },
  traffic: { en: 'Traffic', ar: 'حركة البيانات' },
  close: { en: 'Close', ar: 'إغلاق' },
  legendTree: { en: 'where it runs', ar: 'أين تعمل' },
  legendTraffic: { en: 'where requests go (hover a box, or turn on Traffic)', ar: 'مسار الطلبات (مرّر على مربع، أو فعّل حركة البيانات)' },
} as const satisfies Record<string, L | Record<string, L>>
