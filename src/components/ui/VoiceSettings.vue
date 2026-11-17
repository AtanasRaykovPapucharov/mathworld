<template>
  <q-dialog v-model="open">
    <q-card class="voice-card">
      <q-card-section class="row items-center no-wrap q-pb-none">
        <span class="badge-ic"><q-icon name="record_voice_over" size="24px" /></span>
        <div class="col q-ml-md">
          <div class="text-overline text-accent">{{ $t('speech.settings') }}</div>
          <div class="font-title" style="font-size:1.5rem">{{ $t('speech.title') }}</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>
      <q-card-section>
        <p class="text-soft q-mb-md" style="font-size:.95rem">{{ $t('speech.intro') }}</p>

        <div class="lbl">{{ $t('speech.language') }}</div>
        <q-btn-toggle :model-value="locale" unelevated rounded no-caps spread toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" class="q-mb-md"
          :options="[{ label: 'Български', value: 'bg' }, { label: 'English', value: 'en' }]" @update:model-value="setLocale" />

        <q-toggle :model-value="autoRead" color="accent" class="q-mb-sm" :label="$t('speech.auto')" @update:model-value="v => (settings.readAloud = v)" />
        <div class="text-faint q-mb-md" style="font-size:.82rem;margin-top:-6px;padding-left:52px">{{ $t('speech.autoHint') }}</div>

        <template v-if="list.length">
          <q-select :model-value="current" :options="options" emit-value map-options outlined dense options-dense :label="$t('speech.voice')" class="q-mb-xs"
            @update:model-value="setVoice">
            <template #prepend><q-icon name="person_pin" /></template>
          </q-select>
          <div class="text-faint q-mb-md" style="font-size:.8rem">{{ $t('speech.voicesFound', { n: list.length }) }}</div>

          <div class="lbl row justify-between"><span>{{ $t('speech.rate') }}</span><b>{{ settings.voiceRate.toFixed(2) }}×</b></div>
          <q-slider v-model="settings.voiceRate" :min="0.6" :max="1.4" :step="0.05" color="accent" />
          <div class="ends"><span>{{ $t('speech.slow') }}</span><span>{{ $t('speech.fast') }}</span></div>

          <div class="lbl row justify-between q-mt-sm"><span>{{ $t('speech.pitch') }}</span><b>{{ settings.voicePitch.toFixed(2) }}</b></div>
          <q-slider v-model="settings.voicePitch" :min="0.6" :max="1.5" :step="0.05" color="accent" />
          <div class="ends"><span>{{ $t('speech.low') }}</span><span>{{ $t('speech.high') }}</span></div>
        </template>
        <div v-else-if="supported" class="none">
          <q-icon name="voice_over_off" size="22px" class="q-mr-sm" />
          <div><b>{{ $t('speech.noneTitle') }}</b><div class="text-soft" style="font-size:.88rem">{{ $t('speech.noneHint') }}</div></div>
        </div>
        <div v-else class="none"><q-icon name="voice_over_off" size="22px" class="q-mr-sm" /><b>{{ $t('speech.noVoice') }}</b></div>
      </q-card-section>
      <q-card-actions align="between" class="q-px-md q-pb-md">
        <q-btn flat rounded no-caps color="grey-5" icon="restart_alt" :label="$t('speech.reset')" @click="resetVoice" />
        <SpeakButton id="voice-sample" :text="$t('speech.sample')" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { setLocale } from 'boot/i18n'
import { useSettings } from 'stores/settings'
import { useProfile } from 'stores/profile'
import { voicesFor, voiceFor, supported, stopSpeaking } from 'src/composables/speech'
import SpeakButton from './SpeakButton.vue'

const open = defineModel({ type: Boolean, default: false })
const { t, locale } = useI18n(); const settings = useSettings(); const profile = useProfile()
const autoRead = computed(() => settings.readAloud ?? (profile.grade >= 1 && profile.grade <= 2))
const list = computed(() => voicesFor(locale.value))
const AUTO = '__auto'
const current = computed(() => settings.voiceName[locale.value] || AUTO)
const options = computed(() => [{ label: `${t('speech.voiceAuto')} · ${voiceFor(locale.value)?.name || ''}`, value: AUTO }, ...list.value.map(v => ({ label: `${v.name} (${v.lang})`, value: v.name }))])
function setVoice (v) { stopSpeaking(); settings.voiceName = { ...settings.voiceName, [locale.value]: v === AUTO ? '' : v } }
function resetVoice () { stopSpeaking(); settings.voiceRate = 0.95; settings.voicePitch = 1.05; settings.voiceName = { ...settings.voiceName, [locale.value]: '' } }
</script>

<style scoped>
.voice-card { width: 460px; max-width: 100%; background: linear-gradient(180deg, #1c2050, #13163a); }
.badge-ic { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 14px; color: #0f2b2a; background: linear-gradient(135deg, #5ff0df, #3dd6c6); box-shadow: 0 6px 18px rgba(61,214,198,.35); }
.lbl { font-size: .78rem; text-transform: uppercase; letter-spacing: .1em; font-weight: 800; color: var(--ink-soft); margin-bottom: 4px; }
.lbl b { color: var(--teal); letter-spacing: 0; text-transform: none; font-size: .95rem; }
.ends { display: flex; justify-content: space-between; font-size: .75rem; color: var(--ink-faint); margin-top: -6px; }
.none { display: flex; align-items: flex-start; padding: 12px 14px; border-radius: 14px; background: rgba(255,184,107,.1); border: 1px solid rgba(255,184,107,.35); color: #ffd7ae; }
</style>
