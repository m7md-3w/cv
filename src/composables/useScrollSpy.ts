import { onBeforeUnmount, onMounted, ref } from 'vue'

/** Id of the section currently in the reading zone (upper third of the screen). */
export function useScrollSpy(ids: readonly string[]) {
  const active = ref(ids[0] ?? '')
  let io: IntersectionObserver | undefined

  onMounted(() => {
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) active.value = e.target.id
      },
      { rootMargin: '-30% 0px -65% 0px' },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
  })
  onBeforeUnmount(() => io?.disconnect())
  return active
}
