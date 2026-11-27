import { computed, ref, watchEffect } from 'vue'
import type { L, Lang } from '@/content/types'

const KEY = 'cv.lang'

/** ?lang= (used by the PDF renderer and shared links) > saved choice > browser > Arabic. */
function initial(): Lang {
  const q = new URLSearchParams(location.search).get('lang')
  if (q === 'en' || q === 'ar') return q
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'ar') return saved
  } catch { /* storage blocked */ }
  for (const l of navigator.languages ?? [navigator.language]) {
    if (l.toLowerCase().startsWith('en')) return 'en'
    if (l.toLowerCase().startsWith('ar')) return 'ar'
  }
  return 'ar'
}

const lang = ref<Lang>(initial())

// The page layout never mirrors: <html> stays dir="ltr" so buttons, sidebar and
// controls keep their place. Only text blocks (.txt) follow the language direction.
watchEffect(() => {
  const root = document.documentElement
  root.lang = lang.value
  root.dataset.lang = lang.value
  try { localStorage.setItem(KEY, lang.value) } catch { /* ignore */ }
})

export function useLang() {
  return {
    lang,
    dir: computed(() => (lang.value === 'ar' ? 'rtl' : 'ltr')),
    t: (s: L) => s[lang.value],
    toggle: () => { lang.value = lang.value === 'ar' ? 'en' : 'ar' },
  }
}
