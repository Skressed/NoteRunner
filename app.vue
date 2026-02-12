<template>
  <div class="app">
    <AppHeader />
    <main class="app__main">
      <div class="container">
        <NuxtPage />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
</script>

<style lang="scss">
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  &__main {
    flex: 1;
    padding: $spacing-xl 0 $spacing-3xl;

    @include md {
      padding: $spacing-2xl 0 $spacing-3xl;
    }
  }
}
</style>
