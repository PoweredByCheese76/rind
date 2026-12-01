<template>
  <div>
    <CheeseBar>
      <template #account>
        <CheeseSignIn :user="null" sign-in-to="/login" account-to="/settings" />
      </template>
    </CheeseBar>
    <main style="padding: 2rem; min-height: 60vh">The app's own pages go here.</main>
    <CheeseFooter><a href="/help">Help</a></CheeseFooter>
  </div>
</template>
