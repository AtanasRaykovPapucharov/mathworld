<template>
  <!-- Пренеси прогреса: файл или QR код с линк, без сървър и без регистрация -->
  <div class="glass q-pa-lg">
    <div class="row items-center q-mb-xs">
      <q-icon name="sync_alt" color="accent" size="26px" class="q-mr-sm" />
      <div class="text-h6 text-weight-bold">{{ $t('xfer.title') }}</div>
    </div>
    <p class="text-soft q-mb-md">{{ $t('xfer.intro') }}</p>
    <div class="row q-gutter-sm">
      <q-btn unelevated rounded no-caps color="accent" text-color="dark" icon="qr_code_2" :label="$t('xfer.qr')" :loading="busy" @click="makeQr" />
      <q-btn outline rounded no-caps color="grey-4" icon="download" :label="$t('xfer.save')" @click="saveFile" />
      <q-btn outline rounded no-caps color="grey-4" icon="upload_file" :label="$t('xfer.load')" @click="fileIn.click()" />
      <input ref="fileIn" type="file" accept="application/json,.json" class="hidden" @change="loadFile">
    </div>
    <div v-if="err" class="s-warn q-mt-md">{{ err }}</div>
    <q-dialog v-model="qrOpen">
      <q-card class="x-card">
        <q-card-section class="row items-center no-wrap q-pb-none">
          <div class="text-h6 text-weight-bold col">{{ $t('xfer.qrTitle') }}</div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>
        <q-card-section class="column items-center text-center">
          <p class="text-soft">{{ $t('xfer.qrHint') }}</p>
          <img :src="qr" alt="" class="qr">
          <div class="row q-gutter-sm q-mt-md">
            <q-btn outline rounded no-caps color="grey-4" icon="content_copy" :label="copied ? $t('friend.copied') : $t('friend.copy')" @click="copy" />
          </div>
          <div class="s-note">{{ $t('xfer.lite') }} {{ $t('xfer.private') }}</div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { collect, apply, summary, encode, download, canCompress, QR_MAX } from 'src/composables/transfer'

const { t } = useI18n(); const $q = useQuasar()
const busy = ref(false); const err = ref(''); const qrOpen = ref(false); const qr = ref(''); const link = ref(''); const copied = ref(false); const fileIn = ref(null)
async function makeQr () {
  err.value = ''
  if (!canCompress) { err.value = t('xfer.noCompress'); return }
  busy.value = true
  try {
    const base = `${location.origin}${location.pathname}#/import?d=`
    link.value = base + await encode({ ...collect(true), lite: true })
    if (link.value.length > QR_MAX) { err.value = t('xfer.tooBig'); return }
    const QR = (await import('qrcode')).default
    qr.value = await QR.toDataURL(link.value, { margin: 1, width: 300, errorCorrectionLevel: 'L', color: { dark: '#141731', light: '#ffffff' } })
    copied.value = false; qrOpen.value = true
  } catch { err.value = t('xfer.fail') } finally { busy.value = false }
}
async function copy () { try { await navigator.clipboard.writeText(link.value); copied.value = true } catch {} }
function saveFile () { download(collect()) }
function loadFile (e) {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return
  const r = new FileReader()
  r.onload = () => {
    let pack = null
    try { pack = JSON.parse(r.result); summary(pack) } catch { err.value = t('xfer.bad'); return }
    confirmApply(pack)
  }
  r.readAsText(f)
}
function confirmApply (pack) {
  const s = summary(pack)
  $q.dialog({ title: t('xfer.confirmTitle'), message: t('xfer.confirm', { n: s.crystals, xp: s.xp, name: s.name || '-' }), cancel: { flat: true, label: t('ui.cancel') }, ok: { color: 'accent', textColor: 'dark', label: t('xfer.apply') }, dark: true })
    .onOk(() => { try { apply(pack); location.hash = '#/profile'; location.reload() } catch { err.value = t('xfer.bad') } })
}
</script>

<style scoped src="components/sensors/sensor.css"></style>
<style scoped>
.x-card { width: min(420px, 94vw); background: #1b1f48; }
.qr { width: 280px; max-width: 80vw; border-radius: 14px; background: #fff; padding: 6px; }
</style>
