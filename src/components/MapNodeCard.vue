<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core'
import type { NodeStatus } from '@/content/homelabMap'

defineProps<{
  data: {
    label: string
    tech?: string
    status?: NodeStatus
    statusText?: string
    kind: string
    dim?: boolean
    active?: boolean
    width: number
  }
}>()
const tone = { up: 'green', degraded: 'amber', down: 'red', unknown: 'grey' } as const
</script>

<template>
  <div class="mnode txt" :class="[data.kind, { dim: data.dim, active: data.active }]" :style="{ width: `${data.width}px` }">
    <!-- Invisible anchor points. Tree lines: top in, bottom out (or the left "trunk" for a
         category's list). Traffic lines: right out, top in. -->
    <Handle id="t" type="target" :position="Position.Top" :connectable="false" />
    <Handle id="l" type="target" :position="Position.Left" :connectable="false" />
    <Handle id="b" type="source" :position="Position.Bottom" :connectable="false" />
    <Handle id="r" type="source" :position="Position.Right" :connectable="false" />
    <Handle id="r" type="target" :position="Position.Right" :connectable="false" />
    <Handle id="trunk" type="source" :position="Position.Bottom" :connectable="false" class="trunk" />

    <template v-if="data.kind === 'category'">
      <span class="cat">{{ data.label }}</span>
    </template>
    <template v-else>
      <div class="row">
        <span class="label">{{ data.label }}</span>
        <span v-if="data.status" class="tag" :class="tone[data.status]">{{ data.statusText }}</span>
      </div>
      <span v-if="data.tech" class="tech" dir="ltr">{{ data.tech }}</span>
    </template>
  </div>
</template>

<style scoped>
.mnode {
  min-height: 54px;
  padding: 0.45rem 0.65rem;
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  background: var(--surface);
  color: var(--text);
  font-family: var(--font);
  cursor: pointer;
  transition: opacity 0.15s, border-color 0.15s, box-shadow 0.15s;
}
.mnode:hover, .mnode.active { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.mnode.dim { opacity: 0.3; }
.mnode.external, .mnode.device, .mnode.host { border-width: 1.5px; border-color: color-mix(in srgb, var(--accent) 45%, var(--border)); }
.mnode.host { background: color-mix(in srgb, var(--accent-soft) 60%, var(--surface)); }

.mnode.category {
  min-height: 0;
  padding: 0.2rem 0.6rem;
  border: 0;
  border-radius: 999px;
  background: var(--accent-soft);
  cursor: default;
  box-shadow: none;
}
.cat { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--accent); }
html[data-lang='ar'] .cat { letter-spacing: 0; font-size: 0.74rem; }

.row { display: flex; align-items: center; justify-content: space-between; gap: 0.4rem; }
.label {
  display: -webkit-box;
  overflow: hidden;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.3;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.tech {
  display: block;
  margin-top: 0.15rem;
  overflow: hidden;
  color: var(--muted);
  font-size: 0.68rem;
  white-space: nowrap;
  text-overflow: ellipsis;
}
html[data-lang='ar'] .tech { text-align: right; }
.tag { font-size: 0.62rem; padding: 0 0.45rem; }
.tag::before { width: 0.4rem; height: 0.4rem; }
:deep(.vue-flow__handle) { opacity: 0; width: 1px; height: 1px; min-width: 0; min-height: 0; border: 0; }
/* the trunk leaves from the bottom-left corner, so a category's list hangs like a file tree */
:deep(.vue-flow__handle.trunk) { left: 14px; }
</style>
