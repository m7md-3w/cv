import type { L } from './types'

export interface SkillGroup {
  title: L
  items: readonly string[]
  /** Where the proof is: a section id or project id on this page. */
  evidence?: { href: string; label: L }
  pdf?: boolean
}
export interface Pillar {
  icon: string
  title: L
  groups: readonly SkillGroup[]
}

const seeHomelab = { href: '#homelab', label: { en: 'See the homelab', ar: 'شاهد المختبر المنزلي' } }
const seeProjects = { href: '#projects', label: { en: 'See the projects', ar: 'شاهد المشاريع' } }

export const pillars: readonly Pillar[] = [
  {
    icon: '🧱',
    title: { en: 'Infrastructure', ar: 'البنية التحتية' },
    groups: [
      {
        title: { en: 'Linux & self-hosting', ar: 'Linux والاستضافة الذاتية' },
        items: ['Ubuntu Server', 'Arch (CachyOS)', 'Fedora (Nobara)', 'systemd', 'SSH', 'nginx', 'Cloudflare Tunnel', 'cron'],
        evidence: seeHomelab,
      },
      {
        title: { en: 'Networks & security', ar: 'الشبكات والأمن' },
        items: ['ufw / nftables', 'Firewall as code', 'IPv4 / IPv6 hardening', 'CGNAT & dynamic DNS', 'Netplan', 'ss / netstat', 'Aircrack-ng', 'Hashcat'],
        evidence: seeHomelab,
      },
      {
        title: { en: 'Containers & virtualization', ar: 'الحاويات والمحاكاة الافتراضية' },
        items: ['Docker', 'Docker Compose', 'Portainer (GitOps)', 'Proxmox VE', 'QEMU / KVM', 'VirtualBox'],
        evidence: seeHomelab,
      },
      {
        title: { en: 'Automation & monitoring', ar: 'الأتمتة والمراقبة' },
        items: ['Ansible', 'Semaphore UI', 'Coroot (eBPF)', 'journald'],
        evidence: seeHomelab,
      },
    ],
  },
  {
    icon: '🛠️',
    title: { en: 'Building', ar: 'البناء والتطوير' },
    groups: [
      {
        title: { en: 'Software engineering', ar: 'هندسة البرمجيات' },
        items: ['Python', 'FastAPI', 'Pydantic', 'NiceGUI', 'multiprocessing', 'TypeScript', 'Vue 3', 'Git'],
        evidence: seeProjects,
      },
      {
        title: { en: 'Web & data', ar: 'الويب والبيانات' },
        items: ['PostgreSQL', 'MySQL / MariaDB', 'Redis', 'Prisma', 'pandas', 'NumPy', 'Caddy', 'HTML / CSS'],
        evidence: seeProjects,
      },
    ],
  },
  {
    icon: '⚡',
    title: { en: 'Force multipliers', ar: 'مضاعفات الإنتاجية' },
    groups: [
      {
        title: { en: 'AI-assisted engineering', ar: 'الهندسة بمساعدة الذكاء الاصطناعي' },
        items: ['Claude Code', 'AI pair programming', 'Reviewing AI-written code', 'Local LLMs (Ollama)', 'Hugging Face'],
        evidence: { href: '#about', label: { en: 'How I work with AI', ar: 'كيف أعمل مع الذكاء الاصطناعي' } },
      },
      {
        title: { en: 'Also comfortable with', ar: 'أجيد أيضًا' },
        items: ['Microsoft 365', 'LibreOffice', 'FFmpeg', 'DaVinci Resolve', 'GIMP'],
        pdf: false,
      },
    ],
  },
]
