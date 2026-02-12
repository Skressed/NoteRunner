<template>
  <div
    class="todo-item"
    :class="{
      'todo-item--done': todo.completed,
      'todo-item--dragging': isDragging,
      'todo-item--drag-over': isDragOver,
    }"
    draggable="true"
    @dragstart="onDragStart"
    @dragend="$emit('drag-end')"
    @dragenter.prevent="$emit('drag-enter', todo.id)"
    @dragover.prevent
    @drop.prevent="$emit('drop', todo.id)"
  >
    <div class="todo-item__drop-line"></div>

    <div class="todo-item__drag-handle" title="Перетащить">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="9" cy="5" r="1" fill="currentColor"/><circle cx="15" cy="5" r="1" fill="currentColor"/>
        <circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/>
        <circle cx="9" cy="19" r="1" fill="currentColor"/><circle cx="15" cy="19" r="1" fill="currentColor"/>
      </svg>
    </div>

    <button
      class="todo-item__checkbox"
      :class="{ 'todo-item__checkbox--checked': todo.completed }"
      @click="toggleCompleted"
      type="button"
      :aria-label="todo.completed ? 'Снять отметку' : 'Отметить как выполненное'"
    >
      <Transition name="check">
        <svg v-if="todo.completed" width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="2 7 6 11 12 3"/>
        </svg>
      </Transition>
    </button>

    <input
      ref="inputRef"
      v-model="localText"
      type="text"
      class="todo-item__input"
      placeholder="Введите задачу..."
      @blur="commitEdit"
      @keydown.enter="commitEdit"
      @keydown.escape="cancelEdit"
    />

    <button
      class="todo-item__delete btn btn--icon"
      @click="$emit('delete', todo.id)"
      type="button"
      title="Удалить задачу"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { TodoItem } from '~/types'

const props = defineProps<{
  todo: TodoItem
  isDragging?: boolean
  isDragOver?: boolean
}>()

const emit = defineEmits<{
  update: [id: string, changes: Partial<TodoItem>]
  delete: [id: string]
  'drag-start': [id: string]
  'drag-end': []
  'drag-enter': [id: string]
  drop: [id: string]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const localText = ref(props.todo.text)
let previousText = props.todo.text

watch(() => props.todo.text, (val) => {
  localText.value = val
  previousText = val
})

function toggleCompleted() {
  emit('update', props.todo.id, { completed: !props.todo.completed })
}

function commitEdit() {
  const trimmed = localText.value.trim()
  if (trimmed !== previousText) {
    emit('update', props.todo.id, { text: trimmed || previousText })
    previousText = trimmed || previousText
    localText.value = previousText
  }
  inputRef.value?.blur()
}

function cancelEdit() {
  localText.value = previousText
  inputRef.value?.blur()
}

function onDragStart(e: DragEvent) {
  emit('drag-start', props.todo.id)
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', props.todo.id)
  }
}

defineExpose({ focus: () => inputRef.value?.focus() })
</script>

<style lang="scss" scoped>
.todo-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: $radius-sm;
  background: $bg;
  border: 1.5px solid $border;
  @include transition((border-color, background, opacity, transform, box-shadow));
  cursor: default;
  user-select: none;

  &:hover {
    border-color: adjust-color($border, $lightness: -8%);
    background: $card-bg;

    .todo-item__drag-handle {
      opacity: 1;
    }
    .todo-item__delete {
      opacity: 1;
    }
  }

  &--dragging {
    opacity: 0.35;
    transform: scale(0.98);
    background: $bg-secondary !important;
    border-style: dashed !important;
  }

  &--drag-over {
    border-color: $primary !important;
    background: rgba($primary, 0.04) !important;
    box-shadow: 0 0 0 3px rgba($primary, 0.12);

    .todo-item__drop-line {
      opacity: 1;
      transform: scaleX(1);
    }
  }

  &--done {
    opacity: 0.65;
  }

  &__drop-line {
    position: absolute;
    top: -5px;
    left: 12px;
    right: 12px;
    height: 2px;
    background: $primary;
    border-radius: 1px;
    opacity: 0;
    transform: scaleX(0.4);
    transition: opacity 150ms ease, transform 150ms ease;
    pointer-events: none;
  }

  &__drag-handle {
    color: $text-muted;
    opacity: 0.3;
    cursor: grab;
    flex-shrink: 0;
    @include transition(opacity);
    padding: 2px;
    touch-action: none;

    &:active {
      cursor: grabbing;
    }
  }

  &__checkbox {
    @include btn-reset;
    width: 20px;
    height: 20px;
    border-radius: 5px;
    border: 2px solid $border;
    flex-shrink: 0;
    @include flex-center;
    @include transition((background, border-color));
    color: white;
    cursor: pointer;

    &:hover {
      border-color: $success;
    }

    &--checked {
      background: $success;
      border-color: $success;
    }

    &:focus-visible {
      @include focus-ring;
    }
  }

  &__input {
    flex: 1;
    border: none;
    background: transparent;
    font-size: 0.9375rem;
    color: $text;
    outline: none;
    padding: 0;
    cursor: text;
    user-select: text;

    &::placeholder {
      color: $text-muted;
    }
  }

  &__delete {
    flex-shrink: 0;
    opacity: 0;
    @include transition(opacity);
    color: $text-muted;
    padding: 4px;

    &:hover {
      color: $danger !important;
      background: rgba($danger, 0.08) !important;
    }
  }
}

.check-enter-active {
  transition: transform $transition-fast, opacity $transition-fast;
}
.check-enter-from {
  transform: scale(0.4);
  opacity: 0;
}
</style>
