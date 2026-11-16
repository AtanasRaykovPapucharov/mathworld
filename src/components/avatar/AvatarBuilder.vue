<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useProfile } from 'stores/profile'
import { sfx } from 'src/composables/sound'
import UserAvatar from './UserAvatar.vue'
import { AVATAR_OPTIONS, isColorPart, randomConfig, sanitizeConfig, seededConfig, fileToAvatarImage, avatarSrc } from './avatar'

/* Сглоби лице от части или качи снимка. Промените са чернова до „Запази“. */
const open = defineModel({ type: Boolean, default: false })

const { t } = useI18n()
const $q = useQuasar()
const profile = useProfile()

// контролите, групирани както би мислил човек
const GROUPS = [
  { key: 'skin', parts: ['skin'] },
  { key: 'hair', parts: ['hair', 'hairColor'] },
  { key: 'eyes', parts: ['eyes', 'eyeColor'] },
  { key: 'face', parts: ['brows', 'browColor', 'nose', 'mouth', 'facial'] },
  { key: 'accessory', parts: ['headwear', 'eyewear', 'ears', 'extras'] }, // четири групи — шапка и очила заедно
  { key: 'clothes', parts: ['shirt', 'background'] }
]

const config = ref(seededConfig(profile.seed))
const image = ref(null) // data URL на качена снимка или null
const fileInput = ref(null)
const busy = ref(false)
const seed = computed(() => profile.seed)
const draft = computed(() => (image.value ? { kind: 'image', src: image.value } : { kind: 'built', config: config.value }))

// при всяко отваряне започваме от записаното
watch(open, isOpen => {
  if (!isOpen) return
  const saved = profile.face
  image.value = saved?.kind === 'image' ? saved.src : null
  config.value = sanitizeConfig(saved?.kind === 'built' ? saved.config : null, seed.value)
  history.value = []
})

/* Всяка промяна може да се върне — да опиташ не струва нищо. */
const history = ref([])
const remember = () => { history.value.push({ config: config.value, image: image.value }); if (history.value.length > 40) history.value.shift() }
function undo () { const last = history.value.pop(); if (!last) return; config.value = last.config; image.value = last.image; sfx('click') }
function set (part, value) { remember(); image.value = null; config.value = { ...config.value, [part]: value }; sfx('click') }
/** Друг избор само за една част — лицето се „побутва“, не се прави наново. */
function rollPart (part) {
  remember(); image.value = null
  const list = AVATAR_OPTIONS[part]; const others = list.filter(v => v !== config.value[part])
  config.value = { ...config.value, [part]: others[Math.floor(Math.random() * others.length)] ?? list[0] }; sfx('dice')
}
function surprise () { remember(); image.value = null; config.value = randomConfig(); sfx('dice') }
function reset () { remember(); image.value = null; config.value = seededConfig(seed.value) }

/** Запази лицето като PNG картинка. */
async function download () {
  const src = avatarSrc(draft.value, seed.value)
  try {
    const img = new Image()
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = src })
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512
    canvas.getContext('2d').drawImage(img, 0, 0, 512, 512)
    const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = `${seed.value}-avatar.png`; a.click()
  } catch (e) {
    $q.notify({ message: t('avatar.downloadFailed'), color: 'warning', position: 'top' })
  }
}

async function upload (e) {
  const file = e.target.files?.[0]; e.target.value = ''
  if (!file) return
  busy.value = true
  try { remember(); image.value = await fileToAvatarImage(file) } catch (err) { $q.notify({ message: t('avatar.badImage'), color: 'negative' }) } finally { busy.value = false }
}

function save () {
  const ok = profile.setFace(draft.value)
  $q.notify({ message: ok ? t('avatar.saved') : t('avatar.badImage'), color: ok ? 'positive' : 'negative', textColor: ok ? 'dark' : 'white', icon: ok ? 'face' : 'error' })
  if (ok) { sfx('success'); open.value = false }
}

const optionLabel = (part, value, i) => (isColorPart(part) ? t('avatar.colorN', { n: i + 1 }) : t(`avatar.options.${part}.${value}`))
</script>

<template>
  <q-dialog v-model="open">
    <q-card class="avatar-builder glass">
      <q-card-section class="ab-head">
        <div class="ab-title font-title">{{ t('avatar.title') }}</div>
        <q-btn v-close-popup flat round dense icon="close" :aria-label="t('ui.close')" />
      </q-card-section>

      <q-card-section class="ab-body thin-scroll">
        <div class="ab-preview">
          <UserAvatar :avatar="draft" :size="148" :alt="t('avatar.preview')" />
          <p class="ab-sizes">
            <UserAvatar :avatar="draft" :size="34" />
            <UserAvatar :avatar="draft" :size="22" />
            <span>{{ t('avatar.sizes') }}</span>
          </p>
          <div class="ab-preview-actions">
            <q-btn outline rounded no-caps dense color="primary" icon="casino" :label="t('avatar.surprise')" @click="surprise" />
            <q-btn outline rounded no-caps dense color="grey-4" icon="undo" :label="t('avatar.undo')" :disable="!history.length" @click="undo" />
            <q-btn outline rounded no-caps dense color="grey-4" icon="download" :label="t('avatar.download')" @click="download" />
            <q-btn outline rounded no-caps dense color="info" icon="photo_camera" :label="t('avatar.upload')" :loading="busy" @click="fileInput?.click()" />
            <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" hidden @change="upload" />
            <q-btn v-if="image" flat no-caps dense color="negative" :label="t('avatar.removePhoto')" @click="remember(); image = null" />
            <q-btn v-else flat no-caps dense color="grey-5" :label="t('avatar.reset')" @click="reset" />
          </div>
          <p class="ab-note">{{ image ? t('avatar.photoNote') : t('avatar.builtNote') }}</p>
        </div>

        <div class="ab-controls" :class="{ 'is-muted': image }">
          <section v-for="g in GROUPS" :key="g.key" class="ab-group">
            <h3 class="ab-group-title">{{ t(`avatar.groups.${g.key}`) }}</h3>
            <div v-for="part in g.parts" :key="part" class="ab-part">
              <span v-if="g.parts.length > 1" class="ab-part-label">{{ t(`avatar.parts.${part}`) }}</span>
              <button type="button" class="ab-dice" :aria-label="t('avatar.rollPart', { part: t(`avatar.parts.${part}`) })" :title="t('avatar.rollPart', { part: t(`avatar.parts.${part}`) })" @click="rollPart(part)">
                <q-icon name="casino" size="16px" />
              </button>
              <div class="ab-options" role="radiogroup" :aria-label="t(`avatar.parts.${part}`)">
                <button v-for="(value, i) in AVATAR_OPTIONS[part]" :key="value" type="button" role="radio"
                  :aria-checked="!image && config[part] === value" :aria-label="optionLabel(part, value, i)" :title="optionLabel(part, value, i)"
                  :class="[isColorPart(part) ? 'ab-swatch' : 'ab-pill', { 'is-on': !image && config[part] === value }]"
                  :style="isColorPart(part) ? { backgroundColor: value } : undefined" @click="set(part, value)">
                  <template v-if="!isColorPart(part)">{{ optionLabel(part, value, i) }}</template>
                </button>
              </div>
            </div>
          </section>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="ab-actions">
        <q-btn v-close-popup flat rounded no-caps color="grey-4" :label="t('avatar.cancel')" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="check" :label="t('avatar.save')" @click="save" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.avatar-builder { width: 880px; max-width: calc(100vw - 24px); background: rgba(16, 18, 44, .96); color: var(--ink); border: 1px solid var(--line); border-radius: 22px; }
.ab-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 0; }
.ab-title { font-size: 1.5rem; color: var(--gold-hi); }
.ab-body { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 24px; max-height: 70vh; overflow-y: auto; }
.ab-preview { display: flex; flex-direction: column; align-items: center; gap: 12px; position: sticky; top: 0; align-self: start; }
.ab-sizes { display: flex; align-items: center; gap: 8px; margin: 4px 0 0; font-size: .8rem; color: var(--ink-soft); }
.ab-preview-actions { display: flex; flex-direction: column; align-items: stretch; gap: 8px; width: 100%; }
.ab-note { margin: 0; font-size: .85rem; line-height: 1.4; color: var(--ink-soft); text-align: center; }
.ab-controls { display: flex; flex-direction: column; gap: 14px; transition: opacity .2s ease; }
.ab-controls.is-muted { opacity: .55; }
.ab-group-title { margin: 0 0 6px; font-size: 1rem; font-weight: 800; color: var(--gold-hi); }
.ab-part { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin-bottom: 6px; }
.ab-part-label { min-width: 5.5rem; font-size: .88rem; color: var(--ink-soft); }
.ab-dice { display: grid; place-items: center; width: 26px; height: 26px; border: 1px solid var(--line); border-radius: 50%; background: transparent; color: var(--ink-soft); cursor: pointer; }
.ab-dice:hover, .ab-dice:focus-visible { border-color: var(--gold); color: var(--gold); }
.ab-options { display: flex; flex-wrap: wrap; gap: 6px; }
.ab-swatch { width: 30px; height: 30px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, .18); cursor: pointer; padding: 0; transition: transform .15s; }
.ab-swatch:hover { transform: scale(1.08); }
.ab-swatch.is-on { border-color: #fff; box-shadow: 0 0 0 3px var(--gold); }
.ab-pill { min-height: 32px; padding: 4px 12px; border: 1.5px solid rgba(255, 255, 255, .16); border-radius: 999px; background: transparent; color: var(--ink); font: inherit; font-size: .9rem; cursor: pointer; }
.ab-pill:hover { border-color: rgba(245, 196, 81, .6); }
.ab-pill.is-on { border-color: var(--gold); background: rgba(245, 196, 81, .14); color: var(--gold-hi); font-weight: 800; }
.ab-swatch:focus-visible, .ab-pill:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
@media (max-width: 640px) {
  .ab-body { grid-template-columns: 1fr; }
  .ab-preview { position: static; }
  .ab-preview-actions { flex-direction: row; flex-wrap: wrap; justify-content: center; }
}
@media (prefers-reduced-motion: reduce) { .ab-controls { transition: none; } }
</style>
