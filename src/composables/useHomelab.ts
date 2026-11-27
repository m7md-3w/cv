import { onMounted, ref } from 'vue'
import bundled from '@/data/homelab.json'
import type { Snapshot } from '@/content/homelabMap'

/**
 * The map's data. The copy bundled at build time renders instantly and is the fallback;
 * if VITE_HOMELAB_URL is set, the live file from the server replaces it when it answers.
 */
const LIVE_URL = import.meta.env.VITE_HOMELAB_URL as string | undefined

export function useHomelab() {
  const data = ref<Snapshot>(bundled as Snapshot)
  const source = ref<'live' | 'snapshot'>('snapshot')

  onMounted(async () => {
    if (!LIVE_URL) return
    try {
      const r = await fetch(LIVE_URL, { signal: AbortSignal.timeout(5000), cache: 'no-store' })
      if (!r.ok) throw new Error(String(r.status))
      const json = (await r.json()) as Snapshot
      if (json.schema === 1 && Array.isArray(json.nodes)) {
        data.value = json
        source.value = 'live'
      }
    } catch {
      /* keep the bundled snapshot */
    }
  })
  return { data, source }
}
