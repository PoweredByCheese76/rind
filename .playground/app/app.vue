<script setup lang="ts">
// The top bar as an app uses it, signed in and signed out, then the older parts.
const me = ref<{ name: string, email: string } | null>({ name: 'Brie Larson-Smith', email: 'brie@example.com' })
const picked = ref('')
</script>

<template>
  <div>
    <CheeseTopBar
      :user="me" sign-in-to="/login" settings-to="/settings"
      @sign-out="me = null" @theme="picked = $event"
    >
      <a href="#" aria-current="page">Overview</a>
      <a href="#">Accounts</a>
      <a href="#">Spending</a>
      <template #tools><button type="button" @click="me = { name: 'Brie', email: 'brie@example.com' }">Sign in again</button></template>
      <template #help><a href="#">Take the tour</a></template>
    </CheeseTopBar>
    <main style="padding: 2rem; min-height: 50vh">The app's own pages go here. Theme picked: <output>{{ picked || 'none yet' }}</output></main>
    <!-- The older pull-down, kept for apps on an older pin. overflow: hidden, as some app headers have on phones. -->
    <header style="display: flex; align-items: center; gap: 10px; padding: 8px 14px; border-top: 1px solid #ddd; overflow: hidden">
      <CheeseMenu>
        <template #account>
          <CheeseSignIn :user="null" sign-in-to="/login" account-to="/settings" />
        </template>
      </CheeseMenu>
      <strong>The older menu</strong>
    </header>
    <!-- Low on the screen, like a phone's bottom bar: the pull-down opens upwards. -->
    <div style="position: fixed; bottom: 8px; left: 8px"><CheeseMenu class="low" /></div>
  </div>
</template>
