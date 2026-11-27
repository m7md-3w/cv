import type { L } from './types'

export interface UsesGroup {
  title: L
  items: readonly string[]
}

export const uses: readonly UsesGroup[] = [
  { title: { en: 'Operating systems', ar: 'أنظمة التشغيل' }, items: ['CachyOS (desktop)', 'Ubuntu Server (homelab)', 'Nobara (laptop)', 'Proxmox VE'] },
  { title: { en: 'Terminal', ar: 'سطر الأوامر' }, items: ['htop / btop', 'ncdu', 'ss', 'journalctl', 'ps', 'nvidia-smi', 'GParted'] },
  { title: { en: 'Development', ar: 'التطوير' }, items: ['VS Code', 'Claude Code', 'Git', 'uv', 'Docker'] },
  { title: { en: 'Media & creative', ar: 'الوسائط والتصميم' }, items: ['FFmpeg / ffprobe', 'MKVToolNix', 'DaVinci Resolve', 'GIMP', 'Sunshine (game streaming)'] },
  { title: { en: 'Office', ar: 'المكتب' }, items: ['Microsoft 365', 'LibreOffice'] },
]

/** What I'm doing right now. Update now and then. */
export const now: readonly L[] = [
  { en: 'Taking networking, Linux and web courses on Yanfaa.', ar: 'أدرس دورات في الشبكات وLinux والويب على منصة ينفع.' },
  { en: 'Moving my homelab app stacks into Git.', ar: 'أنقل حزم تطبيقات مختبري المنزلي إلى Git.' },
  { en: 'Polishing Dashbot and preparing it for publishing.', ar: 'أحسّن Dashbot وأجهّزه للنشر.' },
]
