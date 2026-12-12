<script setup lang="ts">
// The family's other apps, as places CheeseGo can go. Nothing to see.
const { cheese } = useAppConfig()
const { groups } = useCheesePanel()
useCheesePlaces(() => groups.value.flatMap(g => g.apps).filter(a => a.app !== cheese.app).map(a => ({ label: a.name, to: a.url, kind: 'App' })))
</script>

<template>
  <span hidden />
</template>
