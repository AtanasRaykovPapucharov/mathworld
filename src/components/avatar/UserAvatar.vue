<script setup>
import { computed } from 'vue'
import { useProfile } from 'stores/profile'
import { avatarSrc } from './avatar'

/* Аватарът на играча като кръгла картинка — сглобеното лице, качената
   снимка или (по подразбиране) лице, генерирано от името. */
const props = defineProps({
  avatar: { type: Object, default: undefined }, // чернова за преглед вместо записания
  size: { type: [Number, String], default: 40 },
  alt: { type: String, default: '' }
})

const profile = useProfile()
const src = computed(() => avatarSrc(props.avatar !== undefined ? props.avatar : profile.face, profile.seed))
const px = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
</script>

<template>
  <img class="user-avatar" :src="src" :alt="alt" :width="px" :height="px" :style="{ width: px, height: px }" draggable="false" />
</template>

<style scoped>
.user-avatar { display: inline-block; flex: none; border-radius: 50%; object-fit: cover; background: #1c2042; box-shadow: 0 0 0 2px rgba(245, 196, 81, .35); }
</style>
