import type { L } from './types'

export const about: readonly L[] = [
  {
    en: "I'm early in my career and I like solving problems end to end: writing the code, then running the servers, networks and containers it lives on. My home server is where I learn. It runs about twenty services, configured as code and monitored. For the web I write TypeScript, never plain JavaScript: its stricter rules make code easier to build and to debug. I'm security-minded and private by nature: I keep exposure to a minimum and share only what's needed, in my systems and in my life.",
    ar: 'أنا في بداية مسيرتي المهنية، وأحب حل المشكلات من البداية إلى النهاية: أكتب الكود، ثم أدير الخوادم والشبكات والحاويات التي يعمل عليها. خادمي المنزلي هو مختبري للتعلّم؛ يشغّل قرابة عشرين خدمة، مُعدّة بالكامل كأكواد ومراقَبة باستمرار. وفي الويب أكتب بـ TypeScript لا بـ JavaScript العادية: قواعدها الأكثر صرامة تجعل بناء الكود وتتبّع أخطائه أسهل. أهتم بالأمن وأقدّر الخصوصية بطبعي: أُبقي المكشوف في حدّه الأدنى ولا أشارك إلا ما يلزم، في أنظمتي وفي حياتي.',
  },
  {
    en: 'I build with AI as a pair programmer. I set the direction, make the decisions, test on real hardware and review every change; the AI writes much of the code. A lot of what you see here, including this site and my homelab automation, was built that way with Claude Code by Anthropic. It lets me ship in days what would take me months alone, and every session teaches me something new.',
    ar: 'أبني مشاريعي مع الذكاء الاصطناعي كشريك برمجة: أنا أحدد الاتجاه، وأتخذ القرارات، وأختبر على أجهزة حقيقية، وأراجع كل تغيير، بينما يكتب الذكاء الاصطناعي جزءًا كبيرًا من الكود. كثير مما تراه هنا، ومنه هذا الموقع وأتمتة مختبري المنزلي، بُني بهذه الطريقة مع Claude Code من Anthropic. هكذا أُنجز في أيام ما كان سيستغرق مني أشهرًا وحدي، وأتعلّم شيئًا جديدًا في كل جلسة.',
  },
  {
    en: "Day to day I work as a cashier, which taught me to stay calm, accurate and friendly under pressure. I'm looking for my first role in IT, somewhere I can keep solving problems and keep learning.",
    ar: 'أعمل حاليًا محاسبًا، وهذا علّمني الهدوء والدقة واللطف تحت الضغط. أبحث عن أول وظيفة لي في مجال تقنية المعلومات، في مكان أواصل فيه حل المشكلات والتعلّم.',
  },
]

/** One-line summary for the PDF. */
export const summary: L = {
  en: 'Early-career systems administrator and developer, security-minded and privacy-conscious. I run a self-hosted Linux server (about 20 Docker services, configured with Ansible, firewall as code, monitored), and build full-stack apps in Python, TypeScript and Vue, working with AI as a pair programmer.',
  ar: 'مسؤول أنظمة ومطوّر في بداية مسيرته، أهتم بالأمن السيبراني وبالخصوصية. أدير خادم Linux منزليًا (قرابة 20 خدمة على Docker، مُعدّ عبر Ansible، وجدار حماية كأكواد، ومراقَب)، وأبني تطبيقات متكاملة بـ Python وTypeScript وVue، مستعينًا بالذكاء الاصطناعي كشريك برمجة.',
}
