
export const homelab = {
  intro: {
    en: 'One small server at home runs everything I host. It sits behind carrier-grade NAT, so nothing reaches it directly; apps are published through a Cloudflare Tunnel and nginx. The whole machine is described in Git and can be rebuilt on new hardware.',
    ar: 'خادم صغير في منزلي يشغّل كل ما أستضيفه. يقع خلف NAT على مستوى مزوّد الخدمة، فلا يصل إليه شيء مباشرة؛ وتُنشر التطبيقات عبر Cloudflare Tunnel وnginx. الجهاز بكامله موصوف في Git ويمكن إعادة بنائه على عتاد جديد.',
  },
  highlights: [
    {
      title: { en: 'Infrastructure as code', ar: 'البنية التحتية كأكواد' },
      text: { en: 'Ansible configures the server from Git. A nightly Semaphore job checks that nothing has drifted.', ar: 'Ansible يُعدّ الخادم من Git، ومهمة ليلية في Semaphore تتحقق من عدم وجود أي انحراف.' },
    },
    {
      title: { en: 'Firewall as code', ar: 'الجدار الناري كأكواد' },
      text: { en: '50+ legacy rules audited and cut down; private services locked to the LAN, IPv6 exposure closed.', ar: 'مراجعة أكثر من 50 قاعدة قديمة وتقليصها؛ الخدمات الخاصة مقصورة على الشبكة المحلية، وانكشاف IPv6 مُغلق.' },
    },
    {
      title: { en: 'About 20 services', ar: 'قرابة 20 خدمة' },
      text: { en: 'Media, photos, documents, file sync, smart home and DNS, all in Docker.', ar: 'وسائط وصور ومستندات ومزامنة ملفات ومنزل ذكي وDNS، كلها على Docker.' },
    },
    {
      title: { en: 'Monitored, on a budget', ar: 'مراقبة باقتصاد' },
      text: { en: 'Coroot (eBPF) for metrics, logs and a service map, kept 3 days. Logs capped: the disk is small.', ar: 'Coroot (eBPF) للمقاييس والسجلات وخريطة الخدمات لمدة 3 أيام، مع تحديد حجم السجلات لأن المساحة محدودة.' },
    },
  ],
  mapNote: {
    en: 'The map below is live: an hourly job on the server publishes what is running. I choose what appears, and nothing private (addresses, ports, rules) ever leaves the server.',
    ar: 'الخريطة أدناه حية: مهمة كل ساعة على الخادم تنشر ما يعمل. أنا أختار ما يظهر، ولا يخرج أي شيء خاص (العناوين أو المنافذ أو القواعد) من الخادم.',
  },
  ai: {
    en: 'Built with Claude Code as my pair programmer. I set the requirements, ran every change on the real server first in preview mode, and reviewed it before applying.',
    ar: 'بُني مع Claude Code كشريك برمجة. أنا وضعت المتطلبات، وجرّبت كل تغيير على الخادم الفعلي في وضع المعاينة أولًا، وراجعته قبل تطبيقه.',
  },
} as const satisfies Record<string, unknown>
