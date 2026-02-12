<template>
  <article class="note-card">
    <div class="note-card__body">
      <h3 class="note-card__title">{{ note.title }}</h3>

      <div class="note-card__todos" v-if="visibleTodos.length">
        <div
          v-for="todo in visibleTodos"
          :key="todo.id"
          class="note-card__todo-item"
        >
          <span class="note-card__todo-check" :class="{ 'note-card__todo-check--done': todo.completed }">
            <svg v-if="todo.completed" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="2 6 5 9 10 3"/>
            </svg>
          </span>
          <span class="note-card__todo-text" :class="{ 'note-card__todo-text--done': todo.completed }">
            {{ todo.text }}
          </span>
        </div>

        <div v-if="remainingCount > 0" class="note-card__more">
          +{{ remainingCount }} ещё...
        </div>
      </div>

      <div v-else class="note-card__empty">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        Нет задач
      </div>
    </div>

    <footer class="note-card__footer">
      <span class="note-card__meta">
        {{ formatDate(note.updatedAt) }}
      </span>
      <div class="note-card__actions">
        <NuxtLink :to="`/notes/${note.id}`" class="btn btn--icon" title="Редактировать">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </NuxtLink>
        <button class="btn btn--icon btn--icon-danger" title="Удалить" @click="$emit('delete', note.id)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
          </svg>
        </button>
      </div>
    </footer>
  </article>
</template>

<script setup lang="ts">
import type { Note } from '~/types'

const props = defineProps<{
  note: Note
}>()

defineEmits<{
  delete: [id: string]
}>()

const PREVIEW_COUNT = 3

const visibleTodos = computed(() => props.note.todos.slice(0, PREVIEW_COUNT))
const remainingCount = computed(() => Math.max(0, props.note.todos.length - PREVIEW_COUNT))

function formatDate(iso: string): string {
  const date = new Date(iso)
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
  })
}
</script>

<style lang="scss" scoped>
.note-card {
  @include card;
  display: flex;
  flex-direction: column;
  height: 100%;
  @include transition((box-shadow, transform));
  animation: fadeIn $transition-slow both;

  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }

  &__body {
    flex: 1;
    padding: $spacing-lg;
  }

  &__title {
    font-family: $font-display;
    font-size: 1.125rem;
    font-weight: 600;
    color: $text;
    margin-bottom: $spacing-md;
    @include line-clamp(2);
    line-height: 1.4;
  }

  &__todos {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__todo-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }

  &__todo-check {
    width: 18px;
    height: 18px;
    border-radius: 4px;
    border: 1.5px solid $border;
    flex-shrink: 0;
    margin-top: 2px;
    @include flex-center;
    background: $bg;

    &--done {
      background: $success;
      border-color: $success;
      color: white;
    }
  }

  &__todo-text {
    font-size: 0.875rem;
    color: $text-secondary;
    line-height: 1.5;
    @include line-clamp(2);

    &--done {
      text-decoration: line-through;
      color: $text-muted;
    }
  }

  &__more {
    font-size: 0.8125rem;
    color: $text-muted;
    font-style: italic;
    margin-top: 2px;
    margin-left: 26px;
  }

  &__empty {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.875rem;
    color: $text-muted;
    font-style: italic;
  }

  &__footer {
    @include flex-between;
    padding: $spacing-sm $spacing-lg;
    border-top: 1px solid $border;
    background: $bg;
    border-radius: 0 0 $radius-md $radius-md;
  }

  &__meta {
    font-size: 0.75rem;
    color: $text-muted;
    font-weight: 400;
  }

  &__actions {
    display: flex;
    gap: 2px;
  }
}

.btn--icon-danger {
  &:hover {
    color: $danger !important;
    background: rgba($danger, 0.08) !important;
  }
}
</style>
