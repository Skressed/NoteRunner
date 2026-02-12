import { ref, computed } from 'vue'
import type { NoteFormData } from '~/types'

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export function useUndoRedo(initialState: NoteFormData) {
  const history = ref<NoteFormData[]>([deepClone(initialState)])
  const currentIndex = ref(0)

  const current = computed<NoteFormData>(() => history.value[currentIndex.value])
  const canUndo = computed(() => currentIndex.value > 0)
  const canRedo = computed(() => currentIndex.value < history.value.length - 1)

  function push(state: NoteFormData): void {
    history.value = history.value.slice(0, currentIndex.value + 1)
    history.value.push(deepClone(state))
    currentIndex.value++
  }

  function undo(): NoteFormData | null {
    if (!canUndo.value) return null
    currentIndex.value--
    return deepClone(current.value)
  }

  function redo(): NoteFormData | null {
    if (!canRedo.value) return null
    currentIndex.value++
    return deepClone(current.value)
  }

  function reset(state: NoteFormData): void {
    history.value = [deepClone(state)]
    currentIndex.value = 0
  }

  return {
    current,
    canUndo,
    canRedo,
    push,
    undo,
    redo,
    reset
  }
}
