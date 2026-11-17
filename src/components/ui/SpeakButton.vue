<template>
  <q-btn v-if="supported" flat round dense :icon="speakingId === id ? 'stop_circle' : 'volume_up'" :color="speakingId === id ? 'accent' : 'grey-5'"
    :disable="!ok" :aria-label="$t('speech.read')" @click.stop="toggle">
    <q-tooltip>{{ ok ? (speakingId === id ? $t('speech.stop') : $t('speech.read')) : $t('speech.noVoice') }}</q-tooltip>
  </q-btn>
</template>

<script setup>
import { computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { speak, stopSpeaking, speakingId, canSpeak } from 'src/composables/speech'
import { useSettings } from 'stores/settings'

// 🔊 чете дадения текст на езика на приложението
const props = defineProps({ text: { type: [String, Array], required: true }, id: { type: String, required: true } })
const { locale } = useI18n(); const settings = useSettings()
const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
const ok = computed(() => canSpeak(locale.value))
function toggle () { speak(props.text, locale.value, { id: props.id, rate: settings.voiceRate }) }
onBeforeUnmount(() => { if (speakingId.value === props.id) stopSpeaking() })
</script>
