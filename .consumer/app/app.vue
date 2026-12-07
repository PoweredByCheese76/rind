<script setup lang="ts">
const motif: CheeseMotif = useAppConfig().cheese.motif
const open = ref(false)
const tab = ref('a')
const { show } = useCheeseToast()
const { groups } = useCheesePanel()
useCheeseKeys([{ keys: 'n', does: 'Add an item' }])
const me = { name: 'Brie', email: 'brie@example.com' }
function apply(theme: 'light' | 'dark' | 'system') { return theme }
</script>

<template>
  <CheeseTopBar :user="me" sign-in-to="/login" settings-to="/settings" @sign-out="() => {}" @theme="apply">
    <NuxtLink to="/">Home</NuxtLink>
    <template #tools><NuxtLink to="/help">Help</NuxtLink></template>
  </CheeseTopBar>
  <CheesePageHeader title="Home" lede="A page"><CheeseButton kind="primary" @click="open = true">Add</CheeseButton></CheesePageHeader>
  <CheeseCard title="Things" flush><CheeseEmpty title="None yet"><CheeseButton to="/">Add one</CheeseButton></CheeseEmpty></CheeseCard>
  <CheeseTabs v-model="tab" label="Views" :tabs="[{ id: 'a', label: groups.length ? 'A' : 'B' }]"><CheeseTable label="T"><tbody /></CheeseTable></CheeseTabs>
  <CheeseDialog v-model:open="open" title="Add"><CheeseField label="Name" type="text" required /><CheeseSelect label="Room" :options="[{ value: 1, label: 'Hall' }]" /></CheeseDialog>
  <CheeseGate note="By invitation" href="/api/auth/start" />
  <CheeseNoAccess email="brie@example.com" @sign-out="show('Signed out')" />
  <CheeseToast />
  <CheeseBar>
    <template #account><CheeseSignIn :user="null" sign-in-to="/login" account-to="/account" /></template>
  </CheeseBar>
  <p>{{ motif }}</p>
  <CheeseFooter><NuxtLink to="/help">Help</NuxtLink></CheeseFooter>
</template>
