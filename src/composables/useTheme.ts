import { ref, watchEffect } from 'vue'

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

export function useTheme() {
  return { theme, toggle: () => { theme.value = theme.value === 'dark' ? 'light' : 'dark' } }
}
