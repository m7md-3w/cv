/**
 * Every visible text is written once, in both languages.
 * `L` makes a missing translation a type error, so neither language can fall behind.
 */
export type Lang = 'en' | 'ar'
export type L = Readonly<Record<Lang, string>>

/** Same text in both languages (tech names, URLs, numbers). */
export const same = (s: string): L => ({ en: s, ar: s })

export interface SectionDef {
  id: SectionId
  label: L
}

export type SectionId =
  | 'intro'
  | 'about'
  | 'skills'
  | 'homelab'
  | 'projects'
  | 'experience'
  | 'certificates'
  | 'education'
  | 'languages'
  | 'uses'

export interface LinkDef {
  href: string
  label: L
  kind: 'repo' | 'live' | 'section' | 'drive' | 'file'
}

/** Ongoing = no end date. Months as 'YYYY-MM'. */
export interface Period {
  start: string
  end: string | null
}
