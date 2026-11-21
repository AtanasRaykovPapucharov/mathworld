<template>
  <!-- „Предизвикай приятел“: линк и QR код към същата задача (същите числа от заровете) -->
  <q-btn v-bind="$attrs" :flat="flat" :unelevated="!flat" rounded no-caps :dense="dense" icon="share" :color="flat ? 'grey-4' : 'accent'" :text-color="flat ? undefined : 'dark'" :label="label === false ? undefined : (typeof label === 'string' ? label : $t('friend.share'))" @click.stop="open">
    <q-tooltip v-if="label === false">{{ $t('friend.share') }}</q-tooltip>
  </q-btn>
  <q-dialog v-model="shown">
    <q-card class="share-card">
      <q-card-section class="row items-center no-wrap q-pb-none">
        <q-icon name="share" size="22px" color="accent" class="q-mr-sm" />
        <div class="text-h6 text-weight-bold col">{{ $t('friend.title') }}</div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>
      <q-card-section class="column items-center">
        <p class="text-soft q-mb-md" style="text-align:center">{{ $t('friend.intro', { title: $t(`chapters.${chapterId}.title`) }) }}</p>
        <img v-if="qr" :src="qr" alt="" class="qr" />
        <q-input :model-value="url" readonly dense outlined class="full-width q-mt-md" input-class="url-in">
          <template #append><q-btn flat round dense icon="content_copy" @click="copy"><q-tooltip>{{ $t('friend.copy') }}</q-tooltip></q-btn></template>
        </q-input>
        <div class="row q-gutter-sm q-mt-md">
          <q-btn v-if="canShare" unelevated rounded no-caps color="primary" text-color="dark" icon="send" :label="$t('friend.send')" @click="nativeShare" />
          <q-btn outline rounded no-caps color="grey-4" icon="content_copy" :label="copied ? $t('friend.copied') : $t('friend.copy')" @click="copy" />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProfile } from 'stores/profile'
defineOptions({ inheritAttrs: false })
const props = defineProps({ chapterId: { type: String, required: true }, dice: { type: Array, required: true }, flat: Boolean, dense: Boolean, label: { type: [Boolean, String], default: true } })
const { t } = useI18n(); const profile = useProfile()
const shown = ref(false); const qr = ref(''); const copied = ref(false)
const canShare = typeof navigator !== 'undefined' && !!navigator.share
const url = computed(() => {
  const base = location.origin + location.pathname
  const q = new URLSearchParams({ d: props.dice.join(',') })
  if (profile.name) q.set('n', profile.name.slice(0, 24))
  return `${base}#/c/${props.chapterId}?${q}`
})
async function open () {
  shown.value = true; copied.value = false
  try { const QR = (await import('qrcode')).default; qr.value = await QR.toDataURL(url.value, { margin: 1, width: 220, color: { dark: '#141731', light: '#ffffff' } }) } catch { qr.value = '' }
}
async function copy () { try { await navigator.clipboard.writeText(url.value); copied.value = true } catch { copied.value = false } }
async function nativeShare () { try { await navigator.share({ title: t('app.title'), text: t('friend.msg', { title: t(`chapters.${props.chapterId}.title`) }), url: url.value }) } catch {} }
</script>

<style scoped>
.share-card { width: min(420px, 94vw); background: #1b1f48; }
.qr { width: 220px; height: 220px; border-radius: 14px; background: #fff; padding: 6px; }
:deep(.url-in) { font-size: .8rem; color: var(--ink-soft); }
</style>
