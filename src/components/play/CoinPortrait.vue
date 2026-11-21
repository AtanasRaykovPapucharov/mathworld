<template>
  <!-- Портрет на монета: рисува се чак когато картичката се появи на екрана -->
  <div ref="el" class="coin" :class="{ ready: !!src, locked }" :style="{ width: size + 'px', height: size + 'px' }" role="img" :aria-label="alt">
    <img v-if="src" :src="src" alt="" draggable="false">
    <span v-else class="ph" />
    <span v-if="locked" class="lock"><q-icon name="lock" :size="Math.max(14, size * 0.22) + 'px'" /></span>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { coinImage } from 'src/composables/coin'

// face: настройки на аватар; photo: адрес на истинска снимка (Вариант 2); top/bottom: надпис по ръба (само при голям размер)
const props = defineProps({ face: Object, photo: String, size: { type: Number, default: 56 }, metal: { type: String, default: 'gold' }, top: String, bottom: String, alt: { type: String, default: '' }, locked: Boolean })
const el = ref(null); const src = ref(''); let io = null; let seen = false
async function render () {
  const scale = Math.min(2, window.devicePixelRatio || 1) > 1 ? 2 : 1.5
  const url = await coinImage({ face: props.face, photo: props.photo, size: Math.round(props.size * scale), metal: props.locked ? 'iron' : props.metal, top: props.top, bottom: props.bottom })
  src.value = url
}
onMounted(() => {
  if (!('IntersectionObserver' in window)) { seen = true; render(); return }
  io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { seen = true; io.disconnect(); render() } }, { rootMargin: '300px' })
  io.observe(el.value)
})
watch(() => [props.face, props.photo, props.metal, props.top, props.bottom, props.locked, props.size], () => { if (seen) render() })
onBeforeUnmount(() => io?.disconnect())
</script>

<style scoped>
.coin { position: relative; flex: none; border-radius: 50%; filter: drop-shadow(0 3px 6px rgba(0,0,0,.55)); }
.coin img { width: 100%; height: 100%; display: block; border-radius: 50%; animation: coinIn .35s var(--ease-out, ease) both; }
.ph { display: block; width: 100%; height: 100%; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #5b4a24, #2a2210 70%); opacity: .5; }
.lock { position: absolute; inset: 0; display: grid; place-items: center; color: rgba(233,230,255,.85); text-shadow: 0 2px 6px rgba(0,0,0,.6); }
@keyframes coinIn { from { opacity: 0; transform: rotateY(70deg) scale(.9); } to { opacity: 1; transform: none; } }
</style>
