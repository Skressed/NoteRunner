<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal-overlay" @click.self="onCancel">
        <div class="modal" role="dialog" :aria-modal="true" :aria-labelledby="'modal-title-' + uid">
          <div class="modal__header">
            <div class="modal__icon" :class="`modal__icon--${variant}`">
              <svg v-if="variant === 'danger'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <h2 :id="'modal-title-' + uid" class="modal__title">{{ title }}</h2>
          </div>

          <p v-if="message" class="modal__message">{{ message }}</p>

          <div class="modal__actions">
            <button class="btn btn--outline" @click="onCancel">{{ cancelText }}</button>
            <button
              class="btn"
              :class="variant === 'danger' ? 'btn--accent' : 'btn--primary'"
              @click="onConfirm"
            >
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: boolean
  title: string
  message?: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info'
}>(), {
  confirmText: 'Подтвердить',
  cancelText: 'Отмена',
  variant: 'danger'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'confirm': []
  'cancel': []
}>()

const uid = Math.random().toString(36).slice(2, 9)

function onConfirm() {
  emit('confirm')
  emit('update:modelValue', false)
}

function onCancel() {
  emit('cancel')
  emit('update:modelValue', false)
}

// Close on Escape key
onMounted(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && props.modelValue) {
      onCancel()
    }
  }
  window.addEventListener('keydown', handler)
  onUnmounted(() => window.removeEventListener('keydown', handler))
})
</script>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba($text, 0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  @include flex-center;
  z-index: 1000;
  padding: $spacing-md;
}

.modal {
  background: $card-bg;
  border-radius: $radius-lg;
  box-shadow: $shadow-xl;
  padding: $spacing-xl;
  width: 100%;
  max-width: 420px;
  animation: fadeInScale $transition-base both;

  &__header {
    display: flex;
    align-items: center;
    gap: $spacing-md;
    margin-bottom: $spacing-md;
  }

  &__icon {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    @include flex-center;
    flex-shrink: 0;

    &--danger {
      background: rgba($danger, 0.12);
      color: $danger;
    }
    &--warning {
      background: rgba($warning, 0.12);
      color: adjust-color($warning, $lightness: -20%);
    }
    &--info {
      background: rgba($primary, 0.12);
      color: $primary;
    }
  }

  &__title {
    font-family: $font-display;
    font-size: 1.25rem;
    font-weight: 600;
    color: $text;
  }

  &__message {
    color: $text-secondary;
    font-size: 0.9375rem;
    line-height: 1.6;
    margin-bottom: $spacing-xl;
    margin-left: 60px;
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    gap: $spacing-sm;
    flex-wrap: wrap;
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity $transition-base;

  .modal {
    transition: opacity $transition-base, transform $transition-base;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .modal {
    opacity: 0;
    transform: scale(0.94) translateY(8px);
  }
}
</style>
