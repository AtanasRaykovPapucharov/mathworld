<template>
  <!-- Логически елемент в стандартния (американски) вид. Входовете са при x = 0, y = ±12; изходът е при x = OUT[type]. -->
  <g class="gate" :class="{ on }">
    <path :d="BODY[type]" :fill="on ? 'rgba(255,215,106,.16)' : '#1b1f48'" :stroke="on ? '#ffd76a' : '#8f95d6'" stroke-width="2.5" stroke-linejoin="round" />
    <path v-if="type === 'xor' || type === 'xnor'" d="M-8,-20 Q4,0 -8,20" fill="none" :stroke="on ? '#ffd76a' : '#8f95d6'" stroke-width="2.5" />
    <circle v-if="BUBBLE[type]" :cx="BUBBLE[type]" cy="0" r="5.5" fill="#141731" :stroke="on ? '#ffd76a' : '#8f95d6'" stroke-width="2.5" />
    <text v-if="label" :x="type === 'not' ? 16 : 24" y="5" text-anchor="middle" class="glbl">{{ label }}</text>
  </g>
</template>

<script>
export const OUT = { and: 50, nand: 62, or: 60, nor: 72, xor: 60, xnor: 72, not: 56, buf: 44 }
</script>

<script setup>
defineProps({ type: { type: String, default: 'and' }, on: Boolean, label: { type: String, default: '' } })
const AND = 'M0,-20 H30 A20,20 0 0 1 30,20 H0 Z'
const OR = 'M0,-20 Q28,-20 60,0 Q28,20 0,20 Q12,0 0,-20 Z'
const NOT = 'M0,-17 L44,0 L0,17 Z'
const BODY = { and: AND, nand: AND, or: OR, nor: OR, xor: OR, xnor: OR, not: NOT, buf: NOT }
const BUBBLE = { nand: 56, nor: 66, xnor: 66, not: 50 }
</script>

<style scoped>
.glbl { font-size: 11px; font-weight: 800; fill: #c9cbe6; pointer-events: none; }
.gate.on .glbl { fill: #ffe7a3; }
</style>
