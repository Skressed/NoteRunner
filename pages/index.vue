<template>
  <div class="home-page">
    <div class="home-page__header">
      <div>
        <h1 class="home-page__title">Мои заметки</h1>
        <p class="home-page__subtitle">
          {{ notesStore.notes.length === 0
            ? 'Создайте свою первую заметку'
            : `${notesStore.notes.length} ${pluralNotes(notesStore.notes.length)}`
          }}
        </p>
      </div>
      <NuxtLink to="/notes/new" class="btn btn--primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Новая заметка
      </NuxtLink>
    </div>

    <Transition name="fade" mode="out-in">
      <div v-if="notesStore.sortedNotes.length > 0" key="grid" class="home-page__grid">
        <TransitionGroup name="note-card">
          <NoteCard
            v-for="note in notesStore.sortedNotes"
            :key="note.id"
            :note="note"
            @delete="requestDelete"
          />
        </TransitionGroup>
      </div>

      <div v-else key="empty" class="home-page__empty">
        <div class="home-page__empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        </div>
        <h2 class="home-page__empty-title">Нет заметок</h2>
        <p class="home-page__empty-text">Начните с создания новой заметки. Добавляйте задачи, отслеживайте прогресс!</p>
        <NuxtLink to="/notes/new" class="btn btn--primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Создать первую заметку
        </NuxtLink>
      </div>
    </Transition>

    <ConfirmModal
      v-model="showDeleteModal"
      title="Удалить заметку?"
      message="Это действие нельзя отменить. Заметка и все её задачи будут удалены навсегда."
      confirm-text="Удалить"
      cancel-text="Отмена"
      variant="danger"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { useNotesStore } from '~/stores/notes'

const notesStore = useNotesStore()

const showDeleteModal = ref(false)
const pendingDeleteId = ref<string | null>(null)

function requestDelete(id: string) {
  pendingDeleteId.value = id
  showDeleteModal.value = true
}

function confirmDelete() {
  if (pendingDeleteId.value) {
    notesStore.deleteNote(pendingDeleteId.value)
    pendingDeleteId.value = null
  }
}

function pluralNotes(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'заметка'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'заметки'
  return 'заметок'
}

useHead({ title: 'NoteRunner — Мои заметки' })
</script>

<style lang="scss" scoped>
.home-page {
  &__header {
    @include flex-between;
    margin-bottom: $spacing-xl;
    flex-wrap: wrap;
    gap: $spacing-md;
  }

  &__title {
    font-family: $font-display;
    font-size: 2rem;
    font-weight: 700;
    color: $text;
    letter-spacing: -0.03em;

    @include md { font-size: 2.5rem; }
  }

  &__subtitle {
    font-size: 0.9375rem;
    color: $text-muted;
    margin-top: 4px;
  }
  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: $spacing-md;

    @include sm { grid-template-columns: repeat(2, 1fr); }
    @include lg { grid-template-columns: repeat(3, 1fr); }
    @include xl { grid-template-columns: repeat(4, 1fr); }
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: $spacing-3xl $spacing-xl;
    animation: fadeIn $transition-slow both;
  }

  &__empty-icon {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    background: $bg-secondary;
    @include flex-center;
    color: $text-muted;
    margin-bottom: $spacing-xl;
  }

  &__empty-title {
    font-family: $font-display;
    font-size: 1.5rem;
    font-weight: 600;
    color: $text;
    margin-bottom: $spacing-sm;
  }

  &__empty-text {
    color: $text-secondary;
    font-size: 0.9375rem;
    max-width: 380px;
    margin-bottom: $spacing-xl;
    line-height: 1.7;
  }
}
.note-card-enter-active {
  transition: opacity 280ms ease, transform 280ms ease;
}
.note-card-enter-from {
  opacity: 0;
  transform: translateY(16px) scale(0.97);
}
.note-card-leave-active {
  transition: opacity 200ms ease, transform 200ms ease;
  pointer-events: none;
}
.note-card-leave-to {
  opacity: 0;
  transform: scale(0.94);
}
.note-card-move {
  transition: transform 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
</style>
