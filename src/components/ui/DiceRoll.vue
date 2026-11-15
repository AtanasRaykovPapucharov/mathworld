<template>
  <div class="dice-roll column items-center q-gutter-md">
    <div class="row q-gutter-lg justify-center">
      <div v-for="(v, i) in values" :key="i" class="die" :class="{ rolling }" :style="{ animationDelay: i * 80 + 'ms' }">
        <span v-for="(p, j) in PIPS[v]" :key="j" class="pip" :style="{ gridArea: p }" />
      </div>
    </div>
    <q-btn v-if="!hideButton" unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon="casino"
      :label="label || $t('ui.roll')" :loading="rolling" :class="{ 'btn-glow': pulse }" @click="roll" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { sleep } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const props = defineProps({ label: String, pulse: Boolean, hideButton: Boolean })
const emit = defineEmits(['rolled'])

// Позиции на точките в решетка 3×3 (a..i)
const PIPS = {
  1: ['e'], 2: ['a', 'i'], 3: ['a', 'e', 'i'], 4: ['a', 'c', 'g', 'i'],
  5: ['a', 'c', 'e', 'g', 'i'], 6: ['a', 'c', 'd', 'f', 'g', 'i']
}
const values = ref([3, 5])
const rolling = ref(false)
const d6 = () => 1 + Math.floor(Math.random() * 6)

async function roll () {
  if (rolling.value) return
  rolling.value = true
  sfx('dice')
  for (let i = 0; i < 9; i++) { values.value = [d6(), d6()]; await sleep(70 + i * 12) }
  rolling.value = false
  sfx('land')
  emit('rolled', [...values.value])
}
defineExpose({ roll })
void props
</script>

<style scoped>
.die {
  width: 74px; height: 74px; border-radius: 16px; padding: 12px;
  background: linear-gradient(145deg, #fffaf0, #e9dcc0);
  box-shadow: inset 0 -5px 0 rgba(0,0,0,.18), 0 10px 24px rgba(0,0,0,.45);
  display: grid; grid-template-areas: "a b c" "d e f" "g h i"; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr);
  place-items: center;
}
.pip { width: 12px; height: 12px; border-radius: 50%; background: #141731; box-shadow: inset 0 2px 2px rgba(0,0,0,.4); }
.rolling { animation: tumble .32s infinite linear; }
@keyframes tumble {
  0% { transform: rotate(0) translateY(0) }
  25% { transform: rotate(12deg) translateY(-14px) }
  50% { transform: rotate(-8deg) translateY(0) }
  75% { transform: rotate(10deg) translateY(-8px) }
  100% { transform: rotate(0) translateY(0) }
}
</style>
