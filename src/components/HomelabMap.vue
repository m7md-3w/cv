<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { VueFlow, useVueFlow, type Edge, type Node } from '@vue-flow/core'
import '@vue-flow/core/dist/style.css'
import MapNodeCard from './MapNodeCard.vue'
import { arCategories, arNodes, mapUi, type MapNode } from '@/content/homelabMap'
import { useHomelab } from '@/composables/useHomelab'
import { useLang } from '@/composables/useLang'

const { t, lang } = useLang()
const { data, source } = useHomelab()

// ------------------------------------------------------------------ text helpers
const label = (n: MapNode) => (lang.value === 'ar' ? arNodes[n.id]?.label : undefined) ?? n.label
const desc = (n: MapNode) => (lang.value === 'ar' ? arNodes[n.id]?.description : undefined) ?? n.description
const cat = (c: string) => (lang.value === 'ar' ? arCategories[c] : undefined) ?? c
const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))

const rtf = computed(() => new Intl.RelativeTimeFormat(lang.value, { numeric: 'auto' }))
function ago(iso: string): string {
  const mins = Math.round((Date.parse(iso) - Date.now()) / 60000)
  if (Math.abs(mins) < 60) return rtf.value.format(mins, 'minute')
  if (Math.abs(mins) < 60 * 48) return rtf.value.format(Math.round(mins / 60), 'hour')
  return rtf.value.format(Math.round(mins / 1440), 'day')
}
function upFor(iso: string): string {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86400000)
  const hours = Math.floor((Date.now() - Date.parse(iso)) / 3600000)
  const nf = new Intl.NumberFormat(lang.value, { style: 'unit', unitDisplay: 'long', unit: days >= 1 ? 'day' : 'hour' })
  return fill(t(mapUi.upFor), { d: nf.format(days >= 1 ? days : Math.max(hours, 1)) })
}

const services = computed(() => data.value.nodes.filter((n) => n.status))
const upCount = computed(() => services.value.filter((n) => n.status === 'up').length)

// ------------------------------------------------------------------ wide screens vs phones
const mq = matchMedia('(min-width: 861px)')
const wide = ref(mq.matches)
const onMq = () => { wide.value = mq.matches }
// Room for the details panel beside the tree? Below this (tablets, small laptops, phones) the
// details open as a card at the bottom of the screen instead.
const sideMq = matchMedia('(min-width: 1150px)')
const side = ref(sideMq.matches)
const onSideMq = () => { side.value = sideMq.matches }
onMounted(() => { mq.addEventListener('change', onMq); sideMq.addEventListener('change', onSideMq) })
onBeforeUnmount(() => { mq.removeEventListener('change', onMq); sideMq.removeEventListener('change', onSideMq) })

// ------------------------------------------------------------------ the two kinds of line
// Tree lines = where things live: the network chain (Internet → Router → machines), then
// machine → category → service. Every node has exactly one parent, so they never cross.
// Traffic lines = where requests flow (the catalog's links between services). Shown on demand.
const byId = computed(() => new Map(data.value.nodes.map((n) => [n.id, n])))
const isInfra = (id: string) => byId.value.get(id)?.kind !== 'service'

const network = computed(() => {
  const parent = new Map<string, string>()
  for (const l of data.value.links) {
    if (isInfra(l.from) && isInfra(l.to) && !parent.has(l.to)) parent.set(l.to, l.from)
  }
  return parent
})
const traffic = computed(() =>
  data.value.links.filter((l) => !(isInfra(l.from) && isInfra(l.to)) && byId.value.get(l.from)?.host !== l.to),
)

// ------------------------------------------------------------------ selection
const selected = ref<string | null>(null)
const hovered = ref<string | null>(null)
const showTraffic = ref(false)
const focus = computed(() => hovered.value ?? selected.value)
const selectedNode = computed(() => (selected.value ? byId.value.get(selected.value) : undefined))

const neighbours = computed(() => {
  const f = focus.value
  if (!f) return null
  const s = new Set([f])
  for (const l of traffic.value) {
    if (l.from === f) s.add(l.to)
    if (l.to === f) s.add(l.from)
  }
  const n = byId.value.get(f)
  if (n?.host) s.add(n.host) // its machine
  const p = network.value.get(f)
  if (p) s.add(p) // its uplink
  for (const [child, par] of network.value) if (par === f) s.add(child)
  for (const x of data.value.nodes) if (x.host === f) s.add(x.id)
  return s
})

// ------------------------------------------------------------------ layout (top → down)
const H = 54, CAT_H = 24
/** Desktop shows the tree at this zoom (phones fit it to the screen width). */
const DESK_ZOOM = 1.1, PAD = 12, GAP_Y = 10
/** Desktop: room on the right where the traffic lines run, one lane per source. */
const LANES_W = 120, LANE_0 = 22, LANE_STEP = 22
/** Place the tree exactly, scaled to the box's width (fit-to-view centres it and leaves gaps). */
function pinView() {
  const zoom = (canvas.value?.clientWidth ?? flow.value.width) / flow.value.width
  setViewport({ x: PAD * zoom, y: PAD * zoom, zoom })
}

const flow = computed(() => tallLayout())

/**
 * One column, top down, like a file tree (phones and desktop alike). Each level is indented and hangs from
 * its parent's trunk line on the left; categories are stacked under the server.
 */
function tallLayout() {
  const nodes: Node[] = []
  const edges: Edge[] = []
  const TW = 280, STEP = 18, GAPY = GAP_Y
  const status = (n: MapNode) => (n.status ? t(mapUi.status[n.status]) : undefined)
  const dim = (id: string) => !!neighbours.value && !neighbours.value.has(id)
  let y = 0
  let maxX = 0

  const children = (id: string): string[] => {
    const n = byId.value.get(id)
    if (id.startsWith('cat:')) {
      const [, host, c] = id.split(':')
      return data.value.nodes.filter((s) => s.host === host && (s.category ?? '') === c).map((s) => s.id)
    }
    if (n?.kind === 'host') {
      return [...new Set(data.value.nodes.filter((s) => s.host === id).map((s) => `cat:${id}:${s.category ?? ''}`))]
    }
    // network chain: machines without services first, so the long branch comes last
    const kids = [...network.value].filter(([, p]) => p === id).map(([c]) => c)
    return kids.sort((a, b) => children(a).length - children(b).length)
  }

  const place = (id: string, depth: number, parent?: string) => {
    const x = depth * STEP
    const isCat = id.startsWith('cat:')
    const width = TW
    if (isCat) {
      const c = id.split(':')[2] ?? ''
      nodes.push({ id, type: 'card', position: { x, y }, selectable: false, data: { label: cat(c), kind: 'category', width, dim: !!neighbours.value } })
      y += CAT_H + 8
    } else {
      const n = byId.value.get(id)!
      nodes.push({
        id,
        type: 'card',
        position: { x, y },
        data: { label: label(n), tech: n.tech, status: n.status, statusText: status(n), kind: n.kind, width, dim: dim(id), active: focus.value === id },
      })
      y += H + 2 + GAPY
    }
    maxX = Math.max(maxX, x + width)
    if (parent) {
      edges.push({
        id: `tree:${parent}->${id}`,
        source: parent,
        target: id,
        sourceHandle: 'trunk',
        targetHandle: 'l',
        type: 'smoothstep',
        class: ['tree', neighbours.value && !(neighbours.value.has(parent) && neighbours.value.has(id)) ? 'dim' : ''].join(' '),
      })
    }
    for (const c of children(id)) place(c, depth + 1, id)
  }
  const roots = data.value.nodes.filter((n) => n.kind === 'external' || (!network.value.has(n.id) && n.kind !== 'service'))
  for (const r of roots) place(r.id, 0)

  // Traffic. Desktop: each source gets its own vertical lane in the space right of the tree
  // (shortest spans nearest the boxes), so lines leave the boxes and are easy to follow.
  // Phones have no room for lanes and keep short curves.
  const yOf = new Map(nodes.map((n) => [n.id, n.position.y]))
  const span = new Map<string, number>()
  for (const l of traffic.value) {
    const d = Math.abs((yOf.get(l.to) ?? 0) - (yOf.get(l.from) ?? 0))
    span.set(l.from, Math.max(span.get(l.from) ?? 0, d))
  }
  const lane = new Map([...span].sort((a, b) => a[1] - b[1]).map(([id], i) => [id, i]))
  for (const l of traffic.value) {
    const on = !!focus.value && (l.from === focus.value || l.to === focus.value)
    if (!showTraffic.value && !on) continue
    const route = wide.value
      ? { type: 'smoothstep', pathOptions: { offset: LANE_0 + (lane.get(l.from) ?? 0) * LANE_STEP, borderRadius: 10 } }
      : { type: 'default' }
    edges.push({ id: `traffic:${l.from}->${l.to}`, source: l.from, target: l.to, sourceHandle: 'r', targetHandle: 'r', ...route, animated: true, class: ['traffic', on ? 'hl' : ''].join(' '), zIndex: 10 })
  }
  // A margin all round; on desktop also the traffic lanes on the right.
  const w = maxX + 2 * PAD + (wide.value ? LANES_W : 0)
  const h = y - GAP_Y + 2 * PAD
  // Panning stops at the diagram's edges (the margin included).
  const extent: [[number, number], [number, number]] = [[-PAD, -PAD], [w - PAD, h - PAD]]
  return { nodes, edges, width: w, aspect: `${w} / ${h}`, extent }
}

const { zoomIn, zoomOut, setViewport } = useVueFlow('homelab')

// Full screen: the map takes the whole window (also how phones get a usable map).
const expanded = ref(false)
const canvas = ref<HTMLElement | null>(null)
async function setExpanded(v: boolean) {
  expanded.value = v
  document.documentElement.style.overflow = v ? 'hidden' : ''
  await nextTick()
  // Full screen: a readable zoom from the top, centred (drag or scroll to explore).
  setTimeout(() => {
    if (!v) return pinView()
    const zoom = wide.value ? DESK_ZOOM : 1
    const room = canvas.value?.clientWidth ?? 0
    setViewport({ x: Math.max(8, (room - flow.value.width * zoom) / 2), y: 8, zoom })
  }, 60)
}
const onKey = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') return
  if (!side.value && selected.value) selected.value = null // close the card first
  else if (expanded.value) setExpanded(false)
}
const onResize = () => { if (!expanded.value) pinView() }
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
  document.documentElement.style.overflow = ''
})

</script>

<template>
  <div class="hmap">
    <div class="stage" :class="{ full: expanded }" :role="expanded ? 'dialog' : undefined" :aria-modal="expanded || undefined">
      <div class="bar ctl">
        <p class="summary txt">
          <span class="tag" :class="upCount === services.length ? 'green' : 'amber'">
            {{ fill(t(mapUi.summary), { up: upCount, total: services.length }) }}
          </span>
          <span class="muted">
            <template v-if="source === 'live'">{{ t(mapUi.live) }} · </template>
            {{ fill(t(mapUi.updated), { when: ago(data.generated_at) }) }}
          </span>
        </p>
        <div class="zoom">
          <button class="btn traffic-btn" :class="{ on: showTraffic }" :aria-pressed="showTraffic" @click="showTraffic = !showTraffic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" aria-hidden="true"><path d="M4 18C10 18 14 6 20 6" /></svg>
            {{ t(mapUi.traffic) }}
          </button>
          <button class="btn icon" :aria-label="t(mapUi.zoomOut)" :title="t(mapUi.zoomOut)" @click="zoomOut()">−</button>
          <button class="btn icon" :aria-label="t(mapUi.zoomIn)" :title="t(mapUi.zoomIn)" @click="zoomIn()">+</button>
          <button
            class="btn icon"
            :aria-label="expanded ? t(mapUi.exitFull) : t(mapUi.full)"
            :title="expanded ? t(mapUi.exitFull) : t(mapUi.full)"
            @click="setExpanded(!expanded)"
          >
            <svg v-if="!expanded" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></svg>
          </button>
        </div>
      </div>

      <p class="legend txt muted">
        <span class="key tree-key" aria-hidden="true" />{{ t(mapUi.legendTree) }}
        <span class="key traffic-key" aria-hidden="true" />{{ t(mapUi.legendTraffic) }}
      </p>

      <div class="body">
      <div
        ref="canvas"
        class="canvas card"
        :style="expanded ? undefined : { aspectRatio: flow.aspect, width: wide ? `${flow.width * DESK_ZOOM}px` : undefined }"
        @mouseleave="hovered = null"
      >
        <!-- :key rebuilds the map when the screen crosses the desktop/phone width, so it re-fits -->
        <VueFlow
          id="homelab"
          :key="wide ? 'wide' : 'narrow'"
          :nodes="flow.nodes"
          :edges="flow.edges"
          :nodes-draggable="false"
          :nodes-connectable="false"
          :edges-focusable="false"
          :zoom-on-scroll="expanded"
          :pan-on-drag="wide || expanded"
          :zoom-on-pinch="wide || expanded"
          :zoom-on-double-click="false"
          :prevent-scrolling="expanded"
          :translate-extent="flow.extent"
          :min-zoom="0.12"
          :max-zoom="2"
          @node-click="({ node }) => { if (node.data.kind !== 'category') selected = selected === node.id ? null : node.id }"
          @node-mouse-enter="({ node }) => { if (node.data.kind !== 'category') hovered = node.id }"
          @node-mouse-leave="hovered = null"
          @pane-click="selected = null"
          @pane-ready="pinView"
        >
          <template #node-card="p"><MapNodeCard :data="p.data" /></template>
        </VueFlow>
      </div>

      <!-- Details for the selected box (narrower screens: a card at the bottom of the screen) -->
      <div class="details txt" :class="{ sheet: !side && selectedNode }" aria-live="polite">
        <button v-if="!side && selectedNode" class="btn icon close ctl" :aria-label="t(mapUi.close)" @click="selected = null">×</button>
        <template v-if="selectedNode">
          <b>{{ label(selectedNode) }}</b>
          <span v-if="selectedNode.tech" class="muted"> · <bdi dir="ltr">{{ selectedNode.tech }}</bdi></span>
          <p v-if="desc(selectedNode)">{{ desc(selectedNode) }}</p>
          <p v-if="selectedNode.since" class="muted">{{ upFor(selectedNode.since) }}</p>
        </template>
        <p v-else class="muted">{{ t(mapUi.hint) }}</p>
      </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.5rem; }
.summary { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin: 0; font-size: 0.85rem; }
html[data-lang='ar'] .summary { direction: rtl; }
.zoom { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.zoom .icon { width: 2.1rem; min-height: 2.1rem; padding: 0; font-size: 1.05rem; }
.zoom .btn svg { width: 1rem; height: 1rem; }
.traffic-btn { min-height: 2.1rem; font-size: 0.8rem; }
.traffic-btn.on { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }

.legend { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem 0.5rem; margin: 0 0 0.6rem; font-size: 0.78rem; }
.key { display: inline-block; width: 1.6rem; height: 0; border-top: 2px solid; vertical-align: middle; }
.tree-key { border-color: color-mix(in srgb, var(--muted) 70%, transparent); }
.traffic-key { margin-inline-start: 0.75rem; border-top-style: dashed; border-color: var(--accent); }

.canvas { width: 100%; max-width: 100%; padding: 0; overflow: hidden; }
/* Wide desktop: the tree on one side, details beside it, staying in view while you scroll */
@media (min-width: 1150px) {
  .body { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 1.25rem; align-items: start; }
  .body .details { position: sticky; top: calc(4.5rem + env(safe-area-inset-top, 0px)); margin-top: 0; }
}
.stage.full .body { display: flex; flex: 1; flex-direction: column; min-height: 0; }
.stage.full {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  padding: calc(0.75rem + env(safe-area-inset-top, 0px)) var(--gutter) calc(0.75rem + env(safe-area-inset-bottom, 0px));
  background: var(--bg);
}
.stage.full .canvas { flex: 1; width: 100%; min-height: 0; }
.stage.full .details { position: static; margin-top: 0.75rem; }
.stage .details.sheet {
  position: fixed;
  left: 50%;
  width: min(34rem, calc(100vw - 2 * var(--gutter)));
  transform: translateX(-50%);
  bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
  z-index: 110;
  min-height: 0;
  margin: 0;
  padding: 0.9rem 3rem 0.9rem 1rem;
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: 0 8px 32px rgb(0 0 0 / 0.2);
}
.close { position: absolute; top: 0.5rem; right: 0.5rem; width: 2rem; min-height: 2rem; padding: 0; font-size: 1.2rem; }
.stage.full .details { min-height: 3.5rem; }

.details { min-height: 4.5rem; margin-top: 0.75rem; font-size: 0.9rem; }
.details p { margin: 0.25rem 0 0; }


/* Vue Flow: blend into the page theme */
:deep(.vue-flow__edge.tree .vue-flow__edge-path) { stroke: color-mix(in srgb, var(--muted) 60%, transparent); stroke-width: 1.5; }
:deep(.vue-flow__edge.traffic .vue-flow__edge-path) { stroke: color-mix(in srgb, var(--accent) 55%, transparent); stroke-width: 1.5; stroke-dasharray: 5 4; }
:deep(.vue-flow__edge.traffic.hl .vue-flow__edge-path) { stroke: var(--accent); stroke-width: 2.2; }
:deep(.vue-flow__edge.dim) { opacity: 0.2; }
/* Lines are decoration: dragging on them pans the map like empty space. */
:deep(.vue-flow__edges), :deep(.vue-flow__edge) { pointer-events: none; }
:deep(.vue-flow__node) { cursor: default; }
:deep(.vue-flow__node.selected), :deep(.vue-flow__node:focus) { outline: none; box-shadow: none; }
</style>
