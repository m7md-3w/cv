import { same, type L, type LinkDef } from './types'

export type ProjectStatus = 'live' | 'unlaunched' | 'shelved' | 'ongoing'

export interface Project {
  id: string
  name: L
  tagline: L
  status: ProjectStatus
  /** Leave out when unsure; better no date than a wrong one. */
  year?: string
  bullets: readonly L[]
  stack: readonly string[]
  /** How AI was involved. Shown on every project, by design. */
  ai?: L
  links: readonly (LinkDef & { access?: RepoAccess })[]
  featured?: boolean
  /** false = website only, not in the PDF. */
  pdf?: boolean
}

/** public = linked. soon = private for now, will be published. closed = private for good. */
export type RepoAccess = 'public' | 'soon' | 'closed'

const repo = (name: string, access: RepoAccess = 'soon'): LinkDef & { access: RepoAccess } => ({
  href: `https://github.com/m7md-3w/${name}`,
  label: { en: 'Source code', ar: 'الكود المصدري' },
  kind: 'repo',
  access, // only public repos are linked; the others show a note instead
})

export const projects: readonly Project[] = [
  {
    id: 'dashbot',
    featured: true,
    name: same('Dashbot'),
    tagline: { en: 'Community analytics dashboard', ar: 'لوحة تحليلات للمجتمعات' },
    status: 'live',
    year: '2026',
    bullets: [
      {
        en: 'A Discord bot collects community activity; a Python pipeline (pandas, NumPy, psycopg 3) turns it into growth statistics stored in PostgreSQL, with Redis for caching.',
        ar: 'بوت Discord يجمع نشاط المجتمع، ومسار بيانات بـ Python (pandas وNumPy وpsycopg 3) يحوّله إلى إحصاءات نمو تُخزَّن في PostgreSQL، مع Redis للتخزين المؤقت.',
      },
      {
        en: 'Vue 3 + TypeScript dashboard: public statistics for everyone, more features after sign-in (Better Auth, Prisma 7).',
        ar: 'لوحة بـ Vue 3 وTypeScript: إحصاءات عامة للجميع، ومزايا إضافية بعد تسجيل الدخول (Better Auth وPrisma 7).',
      },
      {
        en: 'Runs as a Docker Compose stack on my server: Caddy serves the front end, nginx on the host, published through Cloudflare Tunnel.',
        ar: 'يعمل كحزمة Docker Compose على خادمي: Caddy يقدّم الواجهة، وnginx على المضيف، ومنشور عبر Cloudflare Tunnel.',
      },
      {
        en: 'Designed so more platforms than Discord can plug in later.',
        ar: 'مصمَّم بحيث يمكن إضافة منصات أخرى غير Discord لاحقًا.',
      },
    ],
    stack: ['Python', 'pandas', 'NumPy', 'PostgreSQL', 'Redis', 'Vue 3', 'TypeScript', 'Prisma', 'Docker', 'Caddy'],
    ai: {
      en: 'Built with heavy AI assistance on both the front end and the back end. I designed much of the Python data logic and wrote part of it by hand.',
      ar: 'بُني بمساعدة كبيرة من الذكاء الاصطناعي في الواجهتين الأمامية والخلفية. صممت جزءًا كبيرًا من منطق البيانات بـ Python وكتبت جزءًا منه يدويًا.',
    },
    links: [
      { href: 'https://dash.3node.net', label: { en: 'Live demo', ar: 'العرض المباشر' }, kind: 'live' },
      repo('dashbot'),
    ],
  },
  {
    id: 'homelab',
    name: { en: 'Homelab as code', ar: 'المختبر المنزلي كأكواد' },
    tagline: { en: 'A self-hosted server, fully automated', ar: 'خادم مستضاف ذاتيًا ومؤتمت بالكامل' },
    status: 'ongoing',
    year: '2025–2026',
    bullets: [
      {
        en: 'Ansible configures the server from Git (packages, SSH hardening, firewall, Docker, tunnels); a nightly Semaphore job reports drift.',
        ar: 'Ansible يُعدّ الخادم من Git (الحزم، وتقوية SSH، والجدار الناري، وDocker، والأنفاق)، ومهمة ليلية في Semaphore تكشف أي انحراف.',
      },
      {
        en: 'Audited 50+ firewall rules against what was really listening, removed the dead ones, locked services to the LAN and closed IPv6 exposure of Docker containers.',
        ar: 'راجعت أكثر من 50 قاعدة في الجدار الناري مقابل ما يعمل فعليًا، فحذفت غير المستخدم، وقصرت الخدمات على الشبكة المحلية، وأغلقت انكشاف حاويات Docker عبر IPv6.',
      },
      {
        en: 'About 20 services in Docker, monitored with Coroot (eBPF) on a small disk budget.',
        ar: 'قرابة 20 خدمة على Docker، مراقَبة بـ Coroot (eBPF) ضمن مساحة تخزين محدودة.',
      },
    ],
    stack: ['Ansible', 'ufw / nftables', 'Docker', 'Portainer', 'Semaphore', 'Coroot', 'nginx', 'Cloudflare Tunnel', 'Python'],
    ai: {
      en: 'Automated with Claude Code as pair programmer: I set the requirements, tested every step on the live server and reviewed every change.',
      ar: 'أُتمت مع Claude Code كشريك برمجة: أنا وضعت المتطلبات، واختبرت كل خطوة على الخادم الفعلي، وراجعت كل تغيير.',
    },
    links: [
      { href: '#homelab', label: { en: 'See the live map', ar: 'شاهد الخريطة الحية' }, kind: 'section' },
      repo('homelab', 'public'),
    ],
  },
  {
    id: 'desertnode',
    name: same('DesertNode'),
    tagline: { en: 'Game-server rental store (backend)', ar: 'متجر لتأجير خوادم الألعاب (الواجهة الخلفية)' },
    status: 'unlaunched',
    year: '2026',
    bullets: [
      {
        en: 'Built the order and payment backend with FastAPI and Pydantic models.',
        ar: 'بنيت الواجهة الخلفية للطلبات والمدفوعات باستخدام FastAPI ونماذج Pydantic.',
      },
      {
        en: "Handles Moyasar payment webhooks and confirms each payment with Moyasar's API before fulfilling the order, so a forged webhook can't trigger anything.",
        ar: 'يستقبل إشعارات الدفع (Webhooks) من Moyasar، ويتحقق من كل عملية عبر واجهة Moyasar قبل تنفيذ الطلب، فلا يمكن لإشعار مزيّف أن يُفعّل أي شيء.',
      },
      {
        en: 'Team of two: a friend built the front end. Not launched, because of hosting costs.',
        ar: 'فريق من شخصين: صديقي بنى الواجهة الأمامية. لم يُطلق بسبب تكاليف الاستضافة والبنية التحتية.',
      },
    ],
    stack: ['Python', 'FastAPI', 'Pydantic', 'Moyasar', 'Webhooks'],
    ai: {
      en: 'Mostly written by hand over several months; I designed the logic. I used ChatGPT and Gemini as code generators and reviewers for the hard or unfamiliar parts.',
      ar: 'كتبت معظمه يدويًا على مدى عدة أشهر، وصممت منطقه بنفسي. استعنت بـ ChatGPT وGemini لتوليد الكود ومراجعته في الأجزاء الصعبة أو الجديدة عليّ.',
    },
    links: [repo('deseertnode-framework', 'closed')],
  },
  {
    id: 'cv',
    name: { en: 'This CV', ar: 'هذه السيرة الذاتية' },
    tagline: { en: 'One source of truth, two languages, three outputs', ar: 'مصدر واحد، لغتان، ثلاثة مخرجات' },
    status: 'live',
    year: '2026',
    bullets: [
      {
        en: 'Vue 3 + TypeScript. Every text is written once in English and Arabic; a missing translation fails the build.',
        ar: 'Vue 3 وTypeScript. كل نص يُكتب مرة واحدة بالعربية والإنجليزية، وأي ترجمة ناقصة توقف عملية البناء.',
      },
      {
        en: 'The same data builds the website and both PDFs, so they never disagree.',
        ar: 'البيانات نفسها تبني الموقع وملفَّي PDF، فلا يختلفان أبدًا.',
      },
      {
        en: 'Privacy by design: contact details hidden from scrapers, phone number only in the PDF, ID numbers redacted from certificates.',
        ar: 'الخصوصية في صميم التصميم: بيانات التواصل مخفية عن أدوات الجمع الآلي، ورقم الهاتف في ملف PDF فقط، وأرقام الهوية محجوبة في الشهادات.',
      },
      {
        en: 'The homelab map is live: an hourly job on my server publishes an opt-in, redacted snapshot.',
        ar: 'خريطة المختبر المنزلي حية: مهمة كل ساعة على خادمي تنشر لقطة منقّحة لما أختار عرضه فقط.',
      },
    ],
    stack: ['Vue 3', 'TypeScript', 'Vite', 'Playwright', 'Cloudflare Pages'],
    ai: {
      en: 'Built with Claude Code. I designed the content and requirements and directed every decision; Claude wrote most of the code.',
      ar: 'بُني مع Claude Code. أنا صممت المحتوى والمتطلبات ووجّهت كل قرار، وكتب Claude معظم الكود.',
    },
    links: [repo('cv', 'public')],
  },
  {
    id: 'ytdl',
    name: same('3PyD'),
    tagline: { en: 'Resumable bulk audio and video downloads', ar: 'تنزيل جماعي قابل للاستئناف للصوت والفيديو' },
    status: 'shelved',
    year: '2024',
    bullets: [
      {
        en: 'Local web app (NiceGUI) for bulk audio and video downloads with yt-dlp and FFmpeg, up to four at once in separate processes.',
        ar: 'تطبيق ويب محلي (NiceGUI) لتنزيل الصوت والفيديو بالجملة عبر yt-dlp وFFmpeg، حتى أربعة تنزيلات معًا في عمليات منفصلة.',
      },
      {
        en: 'Logs every download by video ID: finished items are skipped, failures are retried, and cancelling never leaves duplicates.',
        ar: 'يسجّل كل تنزيل بمعرّف الفيديو: يتخطى المكتمل، ويعيد محاولة الفاشل، والإلغاء لا يترك ملفات مكررة أبدًا.',
      },
      {
        en: 'My first real project, rewritten several times as I learned (an earlier Tkinter version is archived).',
        ar: 'أول مشروع حقيقي لي، أعدت كتابته عدة مرات مع تعلّمي (نسخة سابقة بـ Tkinter مؤرشفة).',
      },
    ],
    stack: ['Python', 'NiceGUI', 'yt-dlp', 'FFmpeg', 'multiprocessing', 'TOML'],
    ai: {
      en: 'I designed the logic and wrote most of it; ChatGPT and Gemini helped as code generators and reviewers when I hit something new.',
      ar: 'صممت المنطق وكتبت معظمه بنفسي، واستعنت بـ ChatGPT وGemini لتوليد الكود ومراجعته حين واجهت شيئًا جديدًا.',
    },
    links: [repo('3PyD', 'public')],
  },
  {
    id: 'restaurant',
    name: { en: 'Restaurant website', ar: 'موقع المطعم' },
    tagline: { en: 'My first website', ar: 'أول موقع أبنيه' },
    status: 'shelved',
    year: '2026',
    bullets: [
      {
        en: "Started as a first-look static template for the restaurant I work at, made in four days at the owners' request, outside my role. Shelved when they went with a third-party site.",
        ar: 'بدأ نموذجًا أوليًا ثابتًا لموقع المطعم الذي أعمل فيه، أعددته في أربعة أيام بطلب من المُلّاك وخارج نطاق عملي، وتوقف حين اعتمدوا موقعًا من جهة خارجية.',
      },
      {
        en: 'Rebuilt later as a one-page Vue 3 site: Arabic and English, light and dark mode, with the menu and branches read from CSV files, so content changes need no code.',
        ar: 'أعدت بناءه لاحقًا كموقع من صفحة واحدة بـ Vue 3: بالعربية والإنجليزية، وبوضعين فاتح وداكن، وتُقرأ قائمة الطعام والفروع من ملفات CSV، فلا يحتاج تعديل المحتوى إلى كود.',
      },
    ],
    stack: ['Vue 3', 'TypeScript', 'Vite', 'Tailwind CSS'],
    ai: {
      en: 'The rebuild was made with Claude Code and the UI UX Pro Max plugin, a design reference of UI styles, colour palettes, font pairings and UX guidelines that Claude draws on.',
      ar: 'أُعيد بناؤه مع Claude Code وإضافة UI UX Pro Max، وهي مرجع تصميمي يضم أنماط واجهات ولوحات ألوان وأزواج خطوط وإرشادات لتجربة المستخدم يستعين به Claude.',
    },
    links: [
      { href: 'https://mr-bukh.vercel.app', label: { en: 'Live demo', ar: 'العرض المباشر' }, kind: 'live' },
      repo('mr_bukh-public', 'public'),
    ],
    pdf: false,
  },
]
