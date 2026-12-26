import { nextTick, ref, watchEffect } from 'vue'

type Theme = 'light' | 'dark'
const KEY = 'cv.theme'

function initial(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* storage blocked */ }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const theme = ref<Theme>(initial())

watchEffect(() => {
  document.documentElement.dataset.theme = theme.value
  try { localStorage.setItem(KEY, theme.value) } catch { /* ignore */ }
})

const root = document.documentElement

function flip() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  root.dataset.theme = theme.value // now, not on the next tick: the transition captures the page right after
}

/**
 * Switches light/dark. The new theme pours down the screen from the top with a soft
 * edge (View Transitions API; the animation is in base.css). Browsers without that
 * API, and people who ask for reduced motion, get an instant switch.
 */
function toggle() {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return flip()

  root.classList.add('theme-wipe')
  const transition = document.startViewTransition(async () => {
    flip()
    await nextTick() // let the sun/moon icon update before the new page is captured
  })
  transition.finished.finally(() => root.classList.remove('theme-wipe'))
}

export function useTheme() {
  return { theme, toggle }
}
