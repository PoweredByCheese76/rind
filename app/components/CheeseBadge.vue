<script setup lang="ts">
// An app's cheese, drawn in its accent on a soft tint of it.
import { MOTIFS } from '../utils/motifs'

const props = withDefaults(defineProps<{ motif: CheeseMotif, color: string, size?: number }>(), { size: 24 })
const motif = computed(() => MOTIFS[props.motif] ?? MOTIFS.board)
</script>

<template>
  <svg
    class="cheese-badge" :width="size" :height="size" viewBox="0 0 24 24"
    role="img" :aria-label="motif.cheese" :style="{ '--badge': color }"
  >
    <rect width="24" height="24" rx="6" class="ground" />
    <component
      :is="s.tag" v-for="(s, i) in motif.shapes" :key="i" v-bind="s.attrs"
      :class="s.attrs['data-knockout'] ? 'knockout' : s.attrs.fill === 'none' ? 'line' : 'fill'"
    />
  </svg>
</template>

<style scoped>
.cheese-badge { display: block; flex: none; }
.ground { fill: color-mix(in srgb, var(--badge) 16%, var(--cheese-paper)); }
.fill { fill: var(--badge); }
.line { stroke: var(--badge); }
.knockout { stroke: color-mix(in srgb, var(--badge) 16%, var(--cheese-paper)); }
</style>
