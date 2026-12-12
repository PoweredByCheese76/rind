<script setup lang="ts">
// The dot on Help when this app has something new (`news` in apps.json).
// Its own component so apps.json is read only once the menu opens, as in CheeseAppTiles.
import { isNews, newsSeen } from '../utils/family'

const emit = defineEmits<{ news: [day: string] }>()
const { cheese } = useAppConfig()
const apps = useCheeseApps()
const fresh = computed(() => {
  const news = apps.value.find(a => a.app === cheese.app)?.news
  return isNews(news, newsSeen()) ? news : undefined
})
watch(fresh, day => day && emit('news', day), { immediate: true })
</script>

<template>
  <span v-if="fresh" class="ch-news"><span class="ch-sr"> (something new)</span></span>
</template>

<style scoped>
.ch-news { width: 8px; height: 8px; margin-left: auto; border-radius: 50%; background: var(--cheese-gold); }
.ch-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
