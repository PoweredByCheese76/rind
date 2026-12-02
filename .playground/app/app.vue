<template>
  <div>
    <!-- overflow: hidden, as some app headers have on phones: the pull-down must still show. -->
    <header style="display: flex; align-items: center; gap: 10px; padding: 8px 14px; border-bottom: 1px solid #ddd; overflow: hidden">
      <CheeseMenu>
        <template #account>
          <CheeseSignIn :user="null" sign-in-to="/login" account-to="/settings" />
        </template>
      </CheeseMenu>
      <strong>The app's own header</strong>
      <span style="flex: 1" />
      <CheeseMenu align="end" label />
    </header>
    <main style="padding: 2rem; min-height: 60vh">The app's own pages go here.</main>
    <CheeseFooter><a href="/help">Help</a></CheeseFooter>
    <!-- Low on the screen, like a phone's bottom bar: the pull-down opens upwards. -->
    <div style="position: fixed; bottom: 8px; left: 8px"><CheeseMenu class="low" /></div>
  </div>
</template>
