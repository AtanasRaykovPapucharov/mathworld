<template>
  <section ref="frame" class="sim-frame glass" :class="{ 'is-full': full }" :role="full ? 'dialog' : undefined" :aria-modal="full ? 'true' : undefined">
    <header class="row items-center no-wrap q-px-lg q-pt-md q-pb-sm">
      <q-icon name="science" color="accent" size="22px" class="q-mr-sm" />
      <div class="col" style="min-width: 0">
        <div class="text-overline text-accent" style="line-height:1">{{ $t('ui.simulation') }}</div>
        <h3 class="ellipsis-2-lines">{{ title }}</h3>
      </div>
      <q-btn v-if="s3d && s3d.has.value" unelevated rounded dense no-caps class="btn3d q-mr-xs" :class="{ on: s3d.mode.value === '3d' }"
        :icon="s3d.mode.value === '3d' ? 'crop_square' : 'view_in_ar'" :label="s3d.mode.value === '3d' ? '2D' : '3D'" @click="s3d.toggle()">
        <q-tooltip>{{ s3d.mode.value === '3d' ? $t('s3d.to2d') : $t('s3d.to3d') }}</q-tooltip>
      </q-btn>
      <q-btn v-if="resettable" flat round dense icon="restart_alt" color="grey-5" :aria-label="$t('ui.reset')" @click="$emit('reset')">
        <q-tooltip>{{ $t('ui.reset') }}</q-tooltip>
      </q-btn>
      <!-- цял екран: на телефон картината става много по-голяма (особено легнал) -->
      <q-btn flat round dense :icon="full ? 'close_fullscreen' : 'open_in_full'" :color="full ? 'primary' : 'grey-5'" class="q-ml-xs"
        :aria-label="full ? $t('simFull.close') : $t('simFull.open')" :aria-pressed="full" @click="toggleFull">
        <q-tooltip>{{ full ? $t('simFull.close') : $t('simFull.open') }}</q-tooltip>
      </q-btn>
    </header>
    <p v-if="hint" class="q-px-lg text-soft q-mb-sm hint"><q-icon name="touch_app" class="q-mr-xs" />{{ hint }}</p>
    <!-- на цял екран в изправен телефон: подсказка да се завърти -->
    <transition name="fade">
      <div v-if="full && portraitPhone && !rotateSeen" class="rotate-tip row items-center no-wrap">
        <q-icon name="screen_rotation" size="20px" class="q-mr-sm" />
        <span class="col">{{ $t('simFull.rotate') }}</span>
        <q-btn flat round dense size="sm" icon="close" :aria-label="$t('ui.close')" @click="rotateSeen = true" />
      </div>
    </transition>
    <!-- бутоните и плъзгачите са най-горе, веднага под заглавието; картината е под тях -->
    <div class="body">
      <div v-if="$slots.controls" class="controls-wrap thin-scroll"><slot name="controls" /></div>
      <div class="stage"><slot /></div>
    </div>
  </section>
</template>

<script setup>
import { inject, ref, onBeforeUnmount, nextTick } from 'vue'
import { useQuasar } from 'quasar'
const s3d = inject('sim3d', null)
defineProps({ title: String, hint: String, resettable: { type: Boolean, default: true } })
defineEmits(['reset'])

const $q = useQuasar()
const frame = ref(null)
const full = ref(false)
const rotateSeen = ref(false)
const portraitPhone = ref(false)
const checkPortrait = () => { portraitPhone.value = $q.screen.lt.sm && window.innerHeight > window.innerWidth }

/* Цял екран: първо „истинският“ (Android, компютър), а там, където го няма (iPhone),
   рамката просто покрива екрана. Esc и бутонът „Назад“ на браузъра я затварят. */
async function enter () {
  full.value = true
  document.documentElement.classList.add('sim-full-open')
  checkPortrait()
  window.addEventListener('resize', onResize)
  window.addEventListener('keydown', onKey)
  try { history.pushState({ ...(history.state || {}), simFull: true }, '') } catch { /* noop */ }
  window.addEventListener('popstate', onPop)
  const el = frame.value
  try {
    if (el?.requestFullscreen && !document.fullscreenElement) {
      await el.requestFullscreen({ navigationUI: 'hide' })
      // на телефон с истински цял екран опитваме легнало положение (не навсякъде е позволено)
      if ($q.screen.lt.sm) await screen.orientation?.lock?.('landscape').catch(() => {})
    }
  } catch { /* остава „покриващият“ вариант */ }
  document.addEventListener('fullscreenchange', onFsChange)
  await nextTick(); window.dispatchEvent(new Event('resize'))
}
function leave (fromPop = false) {
  if (!full.value) return
  full.value = false
  document.documentElement.classList.remove('sim-full-open')
  window.removeEventListener('resize', onResize)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('popstate', onPop)
  document.removeEventListener('fullscreenchange', onFsChange)
  try { screen.orientation?.unlock?.() } catch { /* noop */ }
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
  if (!fromPop && history.state?.simFull) { try { history.back() } catch { /* noop */ } }
  nextTick(() => { window.dispatchEvent(new Event('resize')); frame.value?.scrollIntoView({ block: 'nearest' }) })
}
function toggleFull () { full.value ? leave() : enter() }
function onResize () { checkPortrait() }
function onKey (e) { if (e.key === 'Escape' && !document.fullscreenElement) leave() }
function onPop () { leave(true) }
function onFsChange () { if (!document.fullscreenElement && full.value) leave() }
onBeforeUnmount(() => leave(true))
</script>

<style scoped>
.sim-frame { overflow: hidden; }
.btn3d { padding: 2px 12px; font-weight: 900; letter-spacing: .04em; color: #141731; background: linear-gradient(135deg, #3dd6c6, #62b6ff); box-shadow: 0 4px 14px rgba(61,214,198,.35); }
.btn3d.on { background: rgba(255,255,255,.1); color: #fff; box-shadow: none; border: 1px solid rgba(255,255,255,.2); }
.hint { font-size: .95rem; }
.stage {
  margin: 0 12px; border-radius: 14px; overflow: hidden;
  background:
    linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px) 0 0 / 28px 28px,
    linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px) 0 0 / 28px 28px,
    radial-gradient(ellipse at 50% 0%, #1d2150, #10132b 75%);
  border: 1px solid rgba(255,255,255,.06);
}
.stage :deep(.sim-svg) { max-height: 68vh; }
.sim-frame { padding-bottom: 12px; }
.controls-wrap { padding: 4px 20px 14px; }
.hint { margin-bottom: 6px; }
.rotate-tip { margin: 0 12px 8px; padding: 6px 6px 6px 12px; border-radius: 12px; background: rgba(98,182,255,.12); border: 1px solid rgba(98,182,255,.3); color: #cfe6ff; font-size: .85rem; }
@media (max-width: 599px) {
  .sim-frame header { padding: 10px 12px 4px !important; }
  .sim-frame header h3 { font-size: 1.15rem; }
  .hint { padding-left: 12px !important; padding-right: 12px !important; font-size: .85rem; }
  .controls-wrap { padding: 2px 12px 10px; }
  .stage { margin: 0 6px; border-radius: 12px; }
}

/* ── цял екран ── */
.sim-frame.is-full {
  position: fixed; inset: 0; z-index: 6000; margin: 0; border-radius: 0; border: 0;
  display: flex; flex-direction: column; overflow: hidden;
  background: #0d0f26; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
}
.is-full header { flex: none; }
.is-full .hint { flex: none; }
.is-full .body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow-y: auto; overscroll-behavior: contain; }
.is-full .controls-wrap { flex: none; }
.is-full .stage { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; justify-content: center; margin-bottom: 8px; }
.is-full .stage :deep(.sim-svg) { max-height: calc(100dvh - 150px); }
/* легнал телефон: контролите отстрани, картината взима цялата височина */
@media (orientation: landscape) and (max-height: 560px) {
  .is-full header { padding: 4px 12px 2px !important; }
  .is-full header h3 { font-size: 1rem; }
  .is-full .text-overline, .is-full .hint { display: none; }
  .is-full .body { flex-direction: row; overflow: hidden; }
  .is-full .controls-wrap { order: 2; width: min(300px, 38vw); overflow-y: auto; padding: 4px 10px 10px; }
  .is-full .controls-wrap :deep(.sim-controls) { flex-direction: column; align-items: stretch; gap: 8px; }
  .is-full .controls-wrap :deep(.ctl) { flex: none; min-width: 0; }
  .is-full .stage { order: 1; overflow-y: auto; margin: 0 6px 6px; }
  .is-full .stage :deep(.sim-svg) { max-height: calc(100dvh - 56px); }
}
</style>

<style>
/* докато симулация е на цял екран, страницата отдолу не се превърта */
html.sim-full-open, html.sim-full-open body { overflow: hidden !important; }
/* бутоните за превъртане (ScrollNudge) не трябват на цял екран */
html.sim-full-open .scroll-nudge { display: none !important; }
</style>
