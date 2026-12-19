<template>
  <!-- Телефон/малък екран, само на страници с 3D сцена: едва видими бутони „нагоре/надолу“ вдясно, малко над средата.
       Нужни са, защото върху 3D сцена пръстът понякога върти сцената вместо да превърта страницата. -->
  <div v-show="show" class="scroll-nudge" :class="{ active }" aria-hidden="false">
    <button type="button" class="sn-btn" :class="{ off: atTop }" :disabled="atTop" :aria-label="$t('nudge.up')" @click="go(-1)">
      <q-icon name="keyboard_arrow_up" size="22px" />
    </button>
    <button type="button" class="sn-btn" :class="{ off: atBottom }" :disabled="atBottom" :aria-label="$t('nudge.down')" @click="go(1)">
      <q-icon name="keyboard_arrow_down" size="22px" />
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const atTop = ref(true)
const atBottom = ref(false)
const scrollable = ref(false)
const has3d = ref(false) // на страницата има 3D сцена (тогава пръстът може да „заседне“ в нея)
const active = ref(false) // за миг по-видими след докосване
const small = computed(() => $q.screen.lt.md)
const show = computed(() => small.value && scrollable.value && has3d.value)

let raf = 0; let activeT = 0
function measure () {
  raf = 0
  const el = document.scrollingElement || document.documentElement
  const max = el.scrollHeight - window.innerHeight
  scrollable.value = max > 40
  has3d.value = !!document.querySelector('.s3d-host canvas')
  atTop.value = window.scrollY < 8
  atBottom.value = window.scrollY > max - 8
}
const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }

function go (dir) {
  // около 3/4 от екрана, за да остане малко от предишния изглед за ориентир
  window.scrollBy({ top: dir * Math.round(window.innerHeight * 0.75), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  active.value = true; clearTimeout(activeT); activeT = setTimeout(() => { active.value = false }, 900)
}

let ro = null; let mo = null
onMounted(() => {
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  // съдържанието расте при зареждане на страница/симулация, без да има превъртане
  if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(onScroll); ro.observe(document.body) }
  // 3D сцената се появява/изчезва (бутон 2D ↔ 3D, смяна на страница), без непременно да мени височината
  if (typeof MutationObserver !== 'undefined') { mo = new MutationObserver(onScroll); mo.observe(document.body, { childList: true, subtree: true }) }
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll)
  ro?.disconnect(); mo?.disconnect(); cancelAnimationFrame(raf); clearTimeout(activeT)
})
</script>

<style scoped>
.scroll-nudge {
  position: fixed; right: 0; top: 42%; transform: translateY(-50%); z-index: 900;
  display: flex; flex-direction: column; gap: 6px; padding: 4px 2px 4px 0;
  opacity: .32; transition: opacity .25s;
  pointer-events: none; /* само самите бутони ловят докосване */
}
.scroll-nudge.active, .scroll-nudge:focus-within { opacity: .85; }
.sn-btn {
  pointer-events: auto;
  width: 30px; height: 40px; display: grid; place-items: center; padding: 0;
  border: 1px solid rgba(255,255,255,.14); border-right: 0; border-radius: 12px 0 0 12px;
  background: rgba(20, 23, 54, .55); color: #e8e6f4; cursor: pointer;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation;
}
.sn-btn:active { background: rgba(245,196,81,.35); }
.sn-btn.off { opacity: .35; }
.sn-btn:focus-visible { outline: 2px solid var(--gold); outline-offset: 1px; }
@media print { .scroll-nudge { display: none; } }
</style>
