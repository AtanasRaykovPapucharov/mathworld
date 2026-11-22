<template>
  <q-dialog :model-value="modelValue" position="bottom" transition-show="slide-up" transition-hide="slide-down" class="apad-dialog" @update:model-value="v => emit('update:modelValue', v)" @show="onShow" @hide="onHide">
    <div class="apad" :class="{ shake: shaking }" role="dialog" :aria-label="$t('ux.pad.title')">
      <div class="grab" />
      <div class="row items-center no-wrap q-mb-xs">
        <q-icon name="emoji_events" color="primary" size="20px" class="q-mr-sm" />
        <div class="col text-overline text-gold">{{ $t('ux.pad.title') }}</div>
        <q-btn flat round dense icon="keyboard_arrow_down" color="grey-4" :aria-label="$t('ux.pad.close')" @click="emit('update:modelValue', false)" />
      </div>
      <p v-if="question" class="q">{{ question }}</p>
      <!-- дисплеят -->
      <div class="disp" :class="state">
        <span class="val" :class="{ empty: !value }">{{ value || placeholder }}</span><span v-if="!solved" class="caret" />
        <q-icon v-if="state === 'ok'" name="check_circle" color="positive" size="26px" class="q-ml-sm" />
      </div>
      <div class="fb" :class="state">
        <template v-if="state === 'ok'">{{ $t('ui.correct') }}</template>
        <template v-else-if="state === 'bad'">{{ $t('ui.wrong') }} <span v-if="hint" class="text-soft">💡 {{ hint }}</span></template>
      </div>
      <!-- клавишите -->
      <div class="keys">
        <button v-for="k in KEYS" :key="k.k" type="button" class="key" :class="[k.cls, { wide: k.wide, tall: k.tall }]" :style="k.area ? { gridArea: k.area } : null"
          :disabled="solved || (k.k === 'ok' && !value)" :aria-label="k.aria ? $t(k.aria) : k.label" @click="press(k.k)">
          <q-icon v-if="k.icon" :name="k.icon" size="24px" /><span v-else>{{ k.label }}</span>
          <span v-if="k.k === 'ok'" class="oklbl">{{ $t('ui.check') }}</span>
        </button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'

// Цифрова клавиатура за отговора на телефон: без системната клавиатура, която закрива задачата.
const props = defineProps({
  modelValue: Boolean, value: { type: String, default: '' }, question: String, hint: String,
  feedback: { type: String, default: null }, solved: Boolean, attempt: { type: Number, default: 0 }
})
const emit = defineEmits(['update:modelValue', 'update:value', 'check'])
const { locale, t } = useI18n()
const sep = computed(() => (locale.value === 'en' ? '.' : ','))
const placeholder = computed(() => t('ui.yourAnswer'))
const KEYS = computed(() => [
  { k: '7', label: '7', area: 'a' }, { k: '8', label: '8', area: 'b' }, { k: '9', label: '9', area: 'c' }, { k: 'del', icon: 'backspace', cls: 'fn', area: 'd', aria: 'ux.pad.del' },
  { k: '4', label: '4', area: 'e' }, { k: '5', label: '5', area: 'f' }, { k: '6', label: '6', area: 'g' }, { k: '-', label: '±', cls: 'fn', area: 'h', aria: 'ux.pad.sign' },
  { k: '1', label: '1', area: 'i' }, { k: '2', label: '2', area: 'j' }, { k: '3', label: '3', area: 'k' }, { k: 'ok', icon: 'check', cls: 'ok', area: 'l' },
  { k: 'C', label: 'C', cls: 'fn', area: 'm', aria: 'ux.pad.clear' }, { k: '0', label: '0', area: 'n' }, { k: '.', label: sep.value, area: 'o' }
])
const state = ref('')
watch(() => [props.feedback, props.attempt], ([f]) => { state.value = f || ''; if (f === 'bad') shake() })
watch(() => props.value, () => { if (state.value === 'bad') state.value = '' })
const shaking = ref(false)
function shake () { shaking.value = false; requestAnimationFrame(() => { shaking.value = true; setTimeout(() => { shaking.value = false }, 450) }) }
const buzz = () => { try { navigator.vibrate?.(8) } catch (e) { /* ignore */ } }

function press (k) {
  buzz()
  let v = props.value || ''
  if (k === 'ok') { if (v) emit('check'); return }
  if (k === 'del') v = v.slice(0, -1)
  else if (k === 'C') v = ''
  else if (k === '-') v = v.startsWith('−') ? v.slice(1) : '−' + v
  else if (k === '.') { if (!/[.,]/.test(v)) v = (v.replace('−', '') === '' ? v + '0' : v) + sep.value }
  else if (v.replace(/[−.,]/g, '').length < 12) v = (v === '0' ? '' : v === '−0' ? '−' : v) + k
  emit('update:value', v)
}
// физическата клавиатура също работи, докато панелът е отворен
function onKey (e) {
  if (/^[0-9]$/.test(e.key)) press(e.key)
  else if (e.key === ',' || e.key === '.') press('.')
  else if (e.key === '-') press('-')
  else if (e.key === 'Backspace') press('del')
  else if (e.key === 'Enter') press('ok')
  else return
  e.preventDefault()
}
function onShow () { state.value = props.feedback || ''; window.addEventListener('keydown', onKey) }
function onHide () { window.removeEventListener('keydown', onKey) }
onBeforeUnmount(onHide)
</script>

<style scoped>
.apad { width: 100vw; max-width: 520px; background: linear-gradient(180deg, #1d2150, #121533); border: 1px solid rgba(255,255,255,.08); border-bottom: none; border-radius: 22px 22px 0 0; padding: 6px 14px calc(12px + env(safe-area-inset-bottom)); box-shadow: 0 -12px 40px rgba(0,0,0,.5); }
.grab { width: 44px; height: 4px; border-radius: 4px; background: rgba(255,255,255,.2); margin: 4px auto 8px; }
.q { font-size: .98rem; line-height: 1.4; color: var(--ink); margin: 0 0 10px; max-height: 6.2em; overflow-y: auto; }
.disp { display: flex; align-items: center; justify-content: flex-end; min-height: 58px; padding: 6px 16px; border-radius: 16px; background: rgba(0,0,0,.28); border: 2px solid rgba(245,196,81,.45); font-size: 2rem; font-weight: 900; font-variant-numeric: tabular-nums; transition: border-color .2s, background .2s; }
.disp.ok { border-color: #5be39b; background: rgba(91,227,155,.1); }
.disp.bad { border-color: #ff8fa0; background: rgba(255,107,129,.08); }
.val.empty { color: var(--ink-faint, #8b8fb8); font-size: 1.1rem; font-weight: 700; }
.caret { width: 3px; height: 1.6rem; margin-left: 3px; background: #f5c451; border-radius: 2px; animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.fb { min-height: 1.6em; padding: 4px 4px 6px; font-weight: 800; font-size: .92rem; }
.fb.ok { color: #5be39b; }
.fb.bad { color: #ff8fa0; }
.fb .text-soft { font-weight: 600; }
.keys { display: grid; gap: 8px; grid-template-columns: repeat(4, 1fr); grid-template-areas: 'a b c d' 'e f g h' 'i j k l' 'm n o l'; }
.key { height: 54px; border-radius: 14px; border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.07); color: #fff; font: inherit; font-size: 1.5rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; transition: transform .08s, background .15s; }
.key:active:not(:disabled) { transform: scale(.94); background: rgba(255,255,255,.16); }
.key.fn { background: rgba(98,182,255,.12); color: #9fd2ff; font-size: 1.25rem; }
.key.ok { height: auto; flex-direction: column; background: #f5c451; color: #141731; border: none; box-shadow: 0 6px 18px rgba(245,196,81,.3); }
.key.ok .oklbl { font-size: .78rem; font-weight: 900; }
.key:disabled { opacity: .45; cursor: default; }
.shake { animation: shake .45s; }
</style>
