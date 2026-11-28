import { same, type L } from './types'

export const profile = {
  name: { en: 'Mohammed Omar', ar: 'محمد عمر' },
  title: { en: 'Junior Systems Administrator & Developer', ar: 'مسؤول أنظمة ومطوّر (مبتدئ)' },
  stack: same('Linux · Networks · Security · Docker · Python'),
  headline: {
    en: 'Infrastructure-minded developer: I build the software, and I run the servers, networks and containers it lives on.',
    ar: 'مطوّر بعقلية البنية التحتية: أبني البرمجيات، وأدير الخوادم والشبكات والحاويات التي تعمل عليها.',
  },
  github: 'https://github.com/m7md-3w',
  githubHandle: 'm7md-3w',
} as const satisfies Record<string, L | string>
