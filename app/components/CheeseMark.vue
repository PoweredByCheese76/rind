<script setup lang="ts">
// The Powered by Cheese mark: a wedge with two holes, in the family gold.
withDefaults(defineProps<{ size?: number }>(), { size: 16 })
</script>

<template>
  <svg class="cheese-mark" viewBox="0 0 16 16" :width="size" :height="size" aria-hidden="true">
    <path d="M1.5 12.5 8 3.5l6.5 9z" /><circle cx="7" cy="10" r="1.2" class="hole" /><circle cx="10" cy="10.8" r=".9" class="hole" />
  </svg>
</template>

<style scoped>
.cheese-mark { display: block; flex: none; }
path { fill: var(--cheese-gold); }
.hole { fill: var(--cheese-paper); }
</style>
