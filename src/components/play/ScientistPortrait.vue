<template>
  <div class="sci-portrait" :class="{ locked }" :style="{ '--fc': color, width: size + 'px', height: size + 'px' }">
    <img :src="src" :alt="alt" draggable="false" loading="lazy">
    <span v-if="locked" class="lock"><q-icon name="lock" :size="Math.max(14, size * 0.22) + 'px'" /></span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { svgDataUrl } from 'components/avatar/avatar'
import { PHOTOS, FIELD_COLOR } from 'src/data/scientists'

const props = defineProps({ s: { type: Object, required: true }, size: { type: Number, default: 96 }, alt: { type: String, default: '' }, locked: Boolean })
const color = computed(() => FIELD_COLOR[props.s.fields[0]])
const BG = { math: '#3b3170', phys: '#163a63', chem: '#5a3416' }
const cache = new Map()
const src = computed(() => {
  const s = props.s
  if (PHOTOS.includes(s.id)) return `scientists/${s.id}.jpg`
  if (!cache.has(s.id)) cache.set(s.id, svgDataUrl({ ...s.face, background: BG[s.fields[0]] }))
  return cache.get(s.id)
})
</script>

<style scoped>
.sci-portrait { border-radius: 50%; padding: 3px; background: conic-gradient(from 200deg, var(--fc), transparent 60%, var(--fc)); flex: none; }
.sci-portrait { position: relative; }
.sci-portrait.locked { background: conic-gradient(from 200deg, #4a4d7a, transparent 60%, #4a4d7a); }
.sci-portrait.locked img { filter: grayscale(1) brightness(.5) contrast(.9); }
.lock { position: absolute; inset: 0; display: grid; place-items: center; color: rgba(233,230,255,.85); text-shadow: 0 2px 6px rgba(0,0,0,.6); }
.sci-portrait img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; background: #141731; }
</style>
