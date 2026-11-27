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
onMounted(() => mq.addEventListener('change', onMq))
onBeforeUnmount(() => mq.removeEventListener('change', onMq))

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
const W = 212, H = 54, GX = 20, GY = 64, INDENT = 20, ROW = 76, CAT_H = 24

const flow = computed(() => (wide.value ? wideLayout() : tallLayout()))

/**
 * Phones (portrait): one column, like a file tree. Each level is indented and hangs from
 * its parent's trunk line on the left; categories are stacked under the server.
 */
function tallLayout() {
  const nodes: Node[] = []
  const edges: Edge[] = []
  const TW = 236, STEP = 18, GAPY = 12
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
      y += CAT_H + GAPY
    } else {
      const n = byId.value.get(id)!
      nodes.push({
        id,
        type: 'card',
        position: { x, y },
        data: { label: label(n), tech: n.tech, status: n.status, statusText: status(n), kind: n.kind, width, dim: dim(id), active: focus.value === id },
      })
      y += H + 14 + GAPY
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

  for (const l of traffic.value) {
    const on = !!focus.value && (l.from === focus.value || l.to === focus.value)
    if (!showTraffic.value && !on) continue
    edges.push({ id: `traffic:${l.from}->${l.to}`, source: l.from, target: l.to, sourceHandle: 'r', targetHandle: 'r', type: 'default', animated: true, class: ['traffic', on ? 'hl' : ''].join(' '), zIndex: 10 })
  }
  return { nodes, edges, aspect: `${maxX + 16} / ${y + 8}`, tall: true }
}

/** Wide screens: a classic top-down tree, categories side by side. */
function wideLayout() {
  const nodes: Node[] = []
  const edges: Edge[] = []
  const status = (n: MapNode) => (n.status ? t(mapUi.status[n.status]) : undefined)
  const dim = (id: string) => !!neighbours.value && !neighbours.value.has(id)
  const card = (n: MapNode, x: number, y: number, width = W): Node => ({
    id: n.id,
    type: 'card',
    position: { x, y },
    data: { label: label(n), tech: n.tech, status: n.status, statusText: status(n), kind: n.kind, width, dim: dim(n.id), active: focus.value === n.id },
  })
  const tree = (from: string, to: string, sourceHandle = 'b', targetHandle = 't') =>
    edges.push({
      id: `tree:${from}->${to}`,
      source: from,
      target: to,
      sourceHandle,
      targetHandle,
      type: 'smoothstep',
      class: ['tree', neighbours.value && !(neighbours.value.has(from) && neighbours.value.has(to)) ? 'dim' : ''].join(' '),
    })

  // Machines and the services under them, grouped by category (columns, in catalog order).
  const machines = data.value.nodes.filter((n) => n.kind === 'host')
  const servicesOf = (h: string) => data.value.nodes.filter((n) => n.host === h)
  const categoriesOf = (h: string) => [...new Set(servicesOf(h).map((s) => s.category ?? ''))]
  const span = (h: string) => Math.max(1, categoriesOf(h).length) * (W + GX) - GX

  // Level 2: machines. A machine with services is centred over its own block of columns;
  // a machine without services (a leaf) sits right beside the previous machine, so the
  // chain above stays centred instead of leaning to one side.
  const levelY = (i: number) => i * (H + GY)
  let x = 0
  let lastMachineX = -Infinity
  const machineX = new Map<string, number>()
  const ordered = [...machines].sort((a, b) => categoriesOf(b.id).length - categoriesOf(a.id).length)
  for (const m of ordered) {
    const cats = categoriesOf(m.id)
    if (!cats.length) {
      const mx = Math.max(lastMachineX + W + GX * 4, 0)
      machineX.set(m.id, mx)
      nodes.push(card(m, mx, levelY(2)))
      lastMachineX = mx
      x = Math.max(x, mx + W + GX * 3)
      continue
    }
    const w = span(m.id)
    machineX.set(m.id, x + w / 2 - W / 2)
    cats.forEach((c, ci) => {
      const cx = x + ci * (W + GX)
      const cy = levelY(3)
      const cid = `cat:${m.id}:${c}`
      nodes.push({ id: cid, type: 'card', position: { x: cx, y: cy }, selectable: false, data: { label: cat(c), kind: 'category', width: W, dim: !!neighbours.value } })
      tree(m.id, cid)
      servicesOf(m.id)
        .filter((s) => (s.category ?? '') === c)
        .forEach((s, si) => {
          nodes.push(card(s, cx + INDENT, cy + CAT_H + 16 + si * ROW, W - INDENT))
          tree(cid, s.id, 'trunk', 'l')
        })
    })
    nodes.push(card(m, machineX.get(m.id)!, levelY(2)))
    lastMachineX = machineX.get(m.id)!
    x += w + GX * 3
  }
  const width = Math.max(x - GX * 3, W)

  // Levels 0–1: the network chain above the machines, each centred over what it feeds.
  const centreOver = (ids: string[]) => {
    const xs = ids.map((id) => machineX.get(id) ?? nodePos.get(id)).filter((v): v is number => v !== undefined)
    return xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : width / 2 - W / 2
  }
  const nodePos = new Map<string, number>()
  const upstream = data.value.nodes.filter((n) => n.kind === 'device' || n.kind === 'external')
  for (const level of [1, 0]) {
    for (const n of upstream.filter((u) => (u.kind === 'device' ? 1 : 0) === level)) {
      const children = [...network.value].filter(([, p]) => p === n.id).map(([c]) => c)
      const nx = centreOver(children)
      nodePos.set(n.id, nx)
      nodes.push(card(n, nx, levelY(level)))
    }
  }
  for (const [child, par] of network.value) tree(par, child)

  // Traffic: everything on demand, or just the focused node's routes.
  for (const l of traffic.value) {
    const on = !!focus.value && (l.from === focus.value || l.to === focus.value)
    if (!showTraffic.value && !on) continue
    edges.push({
      id: `traffic:${l.from}->${l.to}`,
      source: l.from,
      target: l.to,
      sourceHandle: 'r',
      targetHandle: 't',
      type: 'default',
      animated: true,
      class: ['traffic', on ? 'hl' : ''].join(' '),
      zIndex: 10,
    })
  }

  const rows = Math.max(0, ...machines.map((m) => Math.max(0, ...categoriesOf(m.id).map((c) => servicesOf(m.id).filter((s) => (s.category ?? '') === c).length))))
  const height = levelY(3) + CAT_H + 16 + rows * ROW
  return { nodes, edges, aspect: `${width + 40} / ${height + 40}`, tall: false }
}

// ------------------------------------------------------------------ desktop vs phone


const { zoomIn, zoomOut, fitView, setViewport } = useVueFlow('homelab')

// Full screen: the map takes the whole window (also how phones get a usable map).
const expanded = ref(false)
async function setExpanded(v: boolean) {
  expanded.value = v
  document.documentElement.style.overflow = v ? 'hidden' : ''
  await nextTick()
  // Phones: a readable zoom from the top (drag to explore). Desktop: everything in view.
  setTimeout(() => (v && !wide.value ? setViewport({ x: 8, y: 8, zoom: 1 }) : fitView({ padding: 0.04 })), 60)
}
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && expanded.value) setExpanded(false) }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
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

      <div class="canvas card" :class="{ tall: flow.tall }" :style="expanded ? undefined : { aspectRatio: flow.aspect }" @mouseleave="hovered = null">
        <!-- :key rebuilds the map when the layout flips (e.g. a tablet is rotated), so it re-fits -->
        <VueFlow
          id="homelab"
          :key="flow.tall ? 'tall' : 'wide'"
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
          :min-zoom="0.12"
          :max-zoom="2"
          fit-view-on-init
          :fit-view-params="{ padding: flow.tall ? 0.02 : 0.04 }"
          @node-click="({ node }) => { if (node.data.kind !== 'category') selected = selected === node.id ? null : node.id }"
          @node-mouse-enter="({ node }) => { if (node.data.kind !== 'category') hovered = node.id }"
          @node-mouse-leave="hovered = null"
          @pane-click="selected = null"
        >
          <template #node-card="p"><MapNodeCard :data="p.data" /></template>
        </VueFlow>
      </div>

      <!-- Details for the selected box (on phones: a sheet at the bottom of the screen) -->
      <div class="details txt" :class="{ sheet: !wide && selectedNode }" aria-live="polite">
        <button v-if="!wide && selectedNode" class="btn icon close ctl" :aria-label="t(mapUi.close)" @click="selected = null">×</button>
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

.canvas { width: 100%; max-height: 38rem; min-height: 16rem; padding: 0; overflow: hidden; }
.stage.full {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  padding: calc(0.75rem + env(safe-area-inset-top, 0px)) var(--gutter) calc(0.75rem + env(safe-area-inset-bottom, 0px));
  background: var(--bg);
}
.stage.full .canvas { flex: 1; max-height: none; min-height: 0; }
.canvas.tall { max-height: none; min-height: 0; }
.sheet {
  position: fixed;
  left: var(--gutter);
  right: var(--gutter);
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
