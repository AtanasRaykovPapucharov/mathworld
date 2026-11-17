<template>
  <button v-if="supported" type="button" class="speak" :class="{ on: active, off: !ok, mini }" :disabled="!ok" :aria-label="active ? $t('speech.stop') : $t('speech.read')" @click.stop="toggle">
    <span class="ic">
      <q-icon v-if="!active" :name="muted ? 'volume_off' : 'record_voice_over'" size="18px" />
      <span v-else class="eq" aria-hidden="true"><i /><i /><i /><i /></span>
    </span>
    <span v-if="!mini" class="lb">{{ active ? $t('speech.stopShort') : $t('speech.listen') }}</span>
    <q-tooltip>{{ muted ? $t('speech.muted') : ok ? (active ? $t('speech.stop') : $t('speech.read')) : $t('speech.noVoice') }}</q-tooltip>
  </button>
</template>

<script setup>
import { computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { speak, stopSpeaking, speakingId, canSpeak, supported } from 'src/composables/speech'
import { useSettings } from 'stores/settings'

// 🔊 чете дадения текст на езика на приложението (гласът и скоростта са от Настройки → Глас и език)
const props = defineProps({ text: { type: [String, Array], required: true }, id: { type: String, required: true }, mini: Boolean })
const { locale } = useI18n()
const settings = useSettings()
const muted = computed(() => settings.volume <= 0)
const ok = computed(() => canSpeak(locale.value) && !muted.value)
const active = computed(() => speakingId.value === props.id)
function toggle () { speak(props.text, locale.value, { id: props.id }) }
onBeforeUnmount(() => { if (speakingId.value === props.id) stopSpeaking() })
</script>

<style scoped>
.speak {
  display: inline-flex; align-items: center; gap: 6px; flex: none;
  height: 34px; padding: 0 14px 0 6px; border-radius: 999px; cursor: pointer;
  font: inherit; font-size: .85rem; font-weight: 800; letter-spacing: .02em;
  color: #0f2b2a; background: linear-gradient(135deg, #5ff0df, #3dd6c6 55%, #2bb3a6);
  border: 0; box-shadow: 0 4px 14px rgba(61, 214, 198, .35), inset 0 1px 0 rgba(255,255,255,.4);
  transition: transform .15s var(--ease-spring), box-shadow .2s, filter .2s;
}
.speak:hover { transform: translateY(-1px) scale(1.03); box-shadow: 0 6px 20px rgba(61, 214, 198, .5), inset 0 1px 0 rgba(255,255,255,.4); }
.speak:active { transform: scale(.97); }
.speak .ic { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: rgba(15, 43, 42, .14); }
.speak.mini { padding: 0 5px; }
.speak.on { color: #2b0f17; background: linear-gradient(135deg, #ffa0b0, #ff6b81); box-shadow: 0 0 0 0 rgba(255, 107, 129, .6); animation: ring 1.6s infinite; }
.speak.off { cursor: not-allowed; filter: grayscale(.9); opacity: .55; box-shadow: none; }
.eq { display: flex; align-items: flex-end; gap: 2px; height: 14px; }
.eq i { width: 3px; border-radius: 2px; background: currentColor; animation: eq .9s ease-in-out infinite; }
.eq i:nth-child(2) { animation-delay: -.3s; } .eq i:nth-child(3) { animation-delay: -.6s; } .eq i:nth-child(4) { animation-delay: -.15s; }
@keyframes eq { 0%, 100% { height: 4px; } 50% { height: 14px; } }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(255, 107, 129, .55); } 70% { box-shadow: 0 0 0 10px rgba(255, 107, 129, 0); } 100% { box-shadow: 0 0 0 0 rgba(255, 107, 129, 0); } }
</style>
