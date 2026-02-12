<template>
  <header class="header">
    <div class="container header__inner">
      <NuxtLink to="/" class="header__logo">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="28" height="28" rx="8" fill="#2d3561"/>
          <path d="M7 8.5h14M7 14h14M7 19.5h8" stroke="white" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span class="header__brand">NoteRunner</span>
      </NuxtLink>
      <nav class="header__nav">
        <NuxtLink to="/" class="header__nav-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          </svg>
          Все заметки
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
.header {
  background: $card-bg;
  border-bottom: 1px solid $border;
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);

  &__inner {
    @include flex-between;
    height: 60px;
  }

  &__logo {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    text-decoration: none;
    @include transition;

    &:hover {
      opacity: 0.8;
    }
  }

  &__brand {
    font-family: $font-display;
    font-size: 1.25rem;
    font-weight: 700;
    color: $primary;
    letter-spacing: -0.02em;
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
  }

  &__nav-link {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.875rem;
    font-weight: 500;
    color: $text-secondary;
    padding: 6px 12px;
    border-radius: $radius-sm;
    @include transition;
    text-decoration: none;

    &:hover,
    &.router-link-active {
      color: $primary;
      background: rgba($primary, 0.06);
    }
  }
}
</style>
