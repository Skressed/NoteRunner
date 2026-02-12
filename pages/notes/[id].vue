<template>
  <div class="edit-page">
    <div class="edit-page__topbar">
      <NuxtLink to="/" class="btn btn--ghost btn--sm">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        Назад
      </NuxtLink>

      <div class="edit-page__topbar-center">
        <span class="edit-page__breadcrumb">{{ isNew ? 'Новая заметка' : 'Редактирование' }}</span>
        <span v-if="isDirty" class="edit-page__unsaved">● не сохранено</span>
      </div>

      <div class="edit-page__topbar-actions">
        <button
          class="btn btn--icon"
          title="Отменить (Ctrl+Z)"
          :disabled="!undoRedo.canUndo.value"
          @click="handleUndo"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 00-4-4H4"/>
          </svg>
        </button>

        <button
          class="btn btn--icon"
          title="Повторить (Shift+Ctrl+Z)"
          :disabled="!undoRedo.canRedo.value"
          @click="handleRedo"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 014-4h12"/>
          </svg>
        </button>

        <div class="edit-page__divider"></div>

        <button
          v-if="!isNew"
          class="btn btn--icon btn--icon-danger"
          title="Удалить заметку"
          @click="showDeleteModal = true"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
          </svg>
        </button>
      </div>
    </div>

    <div class="edit-page__content">
      <div class="edit-page__title-group">
        <input
          v-model="form.title"
          type="text"
          class="edit-page__title-input"
          placeholder="Название заметки..."
          @input="onFormChange"
          @blur="pushToHistory"
          maxlength="200"
        />
      </div>

      <div class="edit-page__todos-section">
        <div class="edit-page__section-header">
          <h2 class="edit-page__section-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
            Задачи
            <span class="edit-page__todo-count">{{ completedCount }}/{{ form.todos.length }}</span>
          </h2>
        </div>

        <div v-if="form.todos.length > 0" class="edit-page__progress">
          <div class="edit-page__progress-bar" :style="{ width: progressPercent + '%' }"></div>
        </div>

        <TransitionGroup
          name="todo-list"
          tag="div"
          class="edit-page__todos"
        >
          <TodoItem
            v-for="(todo, index) in form.todos"
            :key="todo.id"
            :ref="(el) => setTodoRef(el, index)"
            :todo="todo"
            :is-dragging="dragSrcId === todo.id"
            :is-drag-over="dragOverId === todo.id"
            @update="onTodoUpdate"
            @delete="onTodoDelete"
            @drag-start="onDragStart"
            @drag-end="onDragEnd"
            @drag-enter="onDragEnter"
            @drop="onDrop"
          />
        </TransitionGroup>

        <button class="edit-page__add-todo" type="button" @click="addTodo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Добавить задачу
        </button>
      </div>
    </div>

    <div class="edit-page__footer">
      <button class="btn btn--outline" type="button" @click="handleCancel">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
        Отменить
      </button>

      <button class="btn btn--primary" type="button" @click="handleSave">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
          <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
        </svg>
        Сохранить
      </button>
    </div>

    <ConfirmModal
      v-model="showCancelModal"
      title="Отменить изменения?"
      message="Все несохранённые изменения будут потеряны. Вы уверены?"
      confirm-text="Отменить изменения"
      cancel-text="Продолжить редактирование"
      variant="warning"
      @confirm="navigateTo('/')"
    />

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
import type { TodoItem as TodoItemType } from '~/types'
import { useNotesStore } from '~/stores/notes'

const route = useRoute()
const router = useRouter()
const notesStore = useNotesStore()

const id = computed(() => route.params.id as string)
const isNew = computed(() => id.value === 'new')
const existingNote = computed(() => isNew.value ? null : notesStore.getNoteById(id.value))

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function getInitialForm() {
  if (existingNote.value) {
    return {
      title: existingNote.value.title,
      todos: existingNote.value.todos.map((t) => ({ ...t }))
    }
  }
  return { title: '', todos: [] as TodoItemType[] }
}

const form = reactive(getInitialForm())
const undoRedo = useUndoRedo(getInitialForm())
const savedSnapshot = ref(JSON.stringify(getInitialForm()))
const isDirty = computed(() =>
  JSON.stringify({ title: form.title, todos: form.todos }) !== savedSnapshot.value
)

const todoRefs: any[] = []
function setTodoRef(el: any, index: number) {
  if (el) todoRefs[index] = el
}

const completedCount = computed(() => form.todos.filter((t) => t.completed).length)
const progressPercent = computed(() =>
  form.todos.length === 0 ? 0 : Math.round((completedCount.value / form.todos.length) * 100)
)

const showCancelModal = ref(false)
const showDeleteModal = ref(false)

const dragSrcId = ref<string | null>(null)
const dragOverId = ref<string | null>(null)

function onDragStart(id: string) {
  dragSrcId.value = id
}

function onDragEnter(id: string) {
  if (dragSrcId.value && id !== dragSrcId.value) {
    dragOverId.value = id
  }
}

function onDragEnd() {
  dragSrcId.value = null
  dragOverId.value = null
}

function onDrop(targetId: string) {
  if (!dragSrcId.value || dragSrcId.value === targetId) {
    onDragEnd()
    return
  }

  const srcIdx = form.todos.findIndex((t) => t.id === dragSrcId.value)
  const tgtIdx = form.todos.findIndex((t) => t.id === targetId)

  if (srcIdx === -1 || tgtIdx === -1) {
    onDragEnd()
    return
  }

  const [moved] = form.todos.splice(srcIdx, 1)
  form.todos.splice(tgtIdx, 0, moved)

  onDragEnd()
  pushToHistory()
}

let historyTimer: ReturnType<typeof setTimeout> | null = null

function onFormChange() {
  if (historyTimer) clearTimeout(historyTimer)
  historyTimer = setTimeout(pushToHistory, 600)
}

function pushToHistory() {
  undoRedo.push({ title: form.title, todos: form.todos.map((t) => ({ ...t })) })
}

function applyState(state: { title: string; todos: TodoItemType[] }) {
  form.title = state.title
  form.todos.splice(0, form.todos.length, ...state.todos.map((t) => ({ ...t })))
}

function handleUndo() {
  const state = undoRedo.undo()
  if (state) applyState(state)
}

function handleRedo() {
  const state = undoRedo.redo()
  if (state) applyState(state)
}

function onTodoUpdate(id: string, changes: Partial<TodoItemType>) {
  const idx = form.todos.findIndex((t) => t.id === id)
  if (idx !== -1) {
    Object.assign(form.todos[idx], changes)
    pushToHistory()
  }
}

function onTodoDelete(id: string) {
  const idx = form.todos.findIndex((t) => t.id === id)
  if (idx !== -1) {
    form.todos.splice(idx, 1)
    pushToHistory()
  }
}

function addTodo() {
  const newTodo: TodoItemType = { id: generateId(), text: '', completed: false }
  form.todos.push(newTodo)
  nextTick(() => {
    const lastRef = todoRefs[form.todos.length - 1]
    if (lastRef?.focus) lastRef.focus()
  })
}

function handleSave() {
  if (historyTimer) { clearTimeout(historyTimer); historyTimer = null }
  pushToHistory()
  const data = { title: form.title, todos: form.todos.map((t) => ({ ...t })) }
  if (isNew.value) {
    notesStore.createNote(data)
  } else {
    notesStore.updateNote(id.value, data)
  }
  savedSnapshot.value = JSON.stringify(data)
  router.push('/')
}

function handleCancel() {
  if (isDirty.value) showCancelModal.value = true
  else router.push('/')
}

function confirmDelete() {
  notesStore.deleteNote(id.value)
  router.push('/')
}

function onKeydown(e: KeyboardEvent) {
  const ctrl = e.ctrlKey || e.metaKey
  if (!ctrl) return

  if (e.key === 'z' || e.key === 'я' || e.key === 'Z' || e.key === 'Я') {
    e.preventDefault()
    e.stopPropagation()
    if (e.shiftKey) handleRedo()
    else handleUndo()
    return
  }

  if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') {
    e.preventDefault()
    handleSave()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown, true)
  if (!isNew.value && !existingNote.value) router.push('/')
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown, true)
  if (historyTimer) clearTimeout(historyTimer)
})

useHead({
  title: computed(() =>
    form.title
      ? `${form.title} — NoteRunner`
      : isNew.value ? 'Новая заметка — NoteRunner' : 'Редактирование — NoteRunner'
  )
})
</script>

<style lang="scss" scoped>
.edit-page {
  max-width: 720px;
  margin: 0 auto;

  &__topbar {
    @include flex-between;
    margin-bottom: $spacing-xl;
    gap: $spacing-md;
    flex-wrap: wrap;
  }

  &__topbar-center {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    flex: 1;
    justify-content: center;
  }

  &__breadcrumb {
    font-size: 0.875rem;
    color: $text-muted;
    font-weight: 500;
  }

  &__unsaved {
    font-size: 0.75rem;
    color: $warning;
    font-weight: 500;
    animation: fadeIn $transition-base both;
  }

  &__topbar-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  &__divider {
    width: 1px;
    height: 20px;
    background: $border;
    margin: 0 4px;
  }

  &__content {
    @include card;
    overflow: hidden;
    margin-bottom: $spacing-lg;
  }

  &__title-group {
    padding: $spacing-lg $spacing-xl $spacing-md;
    border-bottom: 1px solid $border;
  }

  &__title-input {
    width: 100%;
    border: none;
    outline: none;
    font-family: $font-display;
    font-size: 1.75rem;
    font-weight: 700;
    color: $text;
    background: transparent;
    line-height: 1.3;
    letter-spacing: -0.02em;
    user-select: text;

    &::placeholder { color: $text-muted; }

    @include md { font-size: 2rem; }
  }

  &__todos-section {
    padding: $spacing-lg $spacing-xl;
  }

  &__section-header {
    margin-bottom: $spacing-md;
  }

  &__section-title {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    font-size: 0.8125rem;
    font-weight: 600;
    color: $text-secondary;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  &__todo-count {
    font-size: 0.75rem;
    font-weight: 500;
    color: $text-muted;
    background: $bg-secondary;
    padding: 2px 8px;
    border-radius: 20px;
    margin-left: 4px;
    font-family: $font-body;
    text-transform: none;
    letter-spacing: 0;
  }

  &__progress {
    height: 4px;
    background: $bg-secondary;
    border-radius: 2px;
    margin-bottom: $spacing-md;
    overflow: hidden;
  }

  &__progress-bar {
    height: 100%;
    background: linear-gradient(90deg, $success, adjust-color($success, $lightness: -10%));
    border-radius: 2px;
    transition: width $transition-slow;
  }

  &__todos {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: $spacing-md;
    position: relative;
  }

  &__add-todo {
    @include btn-reset;
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    font-size: 0.9rem;
    color: $text-muted;
    padding: 10px 12px;
    border-radius: $radius-sm;
    border: 1.5px dashed $border;
    width: 100%;
    @include transition((border-color, color, background));

    &:hover {
      border-color: $primary;
      color: $primary;
      background: rgba($primary, 0.04);
    }

    &:focus-visible { @include focus-ring; }
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: $spacing-sm;
    flex-wrap: wrap;

    @include max-sm {
      flex-direction: column-reverse;
      .btn { width: 100%; justify-content: center; }
    }
  }
}

.btn--icon-danger {
  &:hover {
    color: $danger !important;
    background: rgba($danger, 0.08) !important;
  }
}

.todo-list-enter-active {
  transition: opacity 220ms ease, transform 220ms ease;
}
.todo-list-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}

.todo-list-leave-active {
  transition: opacity 160ms ease, transform 160ms ease;
  position: absolute;
  left: 0;
  right: 0;
}
.todo-list-leave-to {
  opacity: 0;
  transform: translateX(12px) scale(0.97);
}

.todo-list-move {
  transition: transform 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
</style>
