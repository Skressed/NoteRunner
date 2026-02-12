import { defineStore } from 'pinia'
import type { Note, TodoItem, NoteFormData } from '~/types'

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useNotesStore = defineStore('notes', {
  state: () => ({
    notes: [] as Note[]
  }),

  getters: {
    getNoteById: (state) => (id: string): Note | undefined =>
      state.notes.find((n) => n.id === id),

    sortedNotes: (state): Note[] =>
      [...state.notes].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
  },

  actions: {
    createNote(data: NoteFormData): Note {
      const now = new Date().toISOString()
      const note: Note = {
        id: generateId(),
        title: data.title.trim() || 'Untitled Note',
        todos: data.todos.map((t) => ({ ...t })),
        createdAt: now,
        updatedAt: now
      }
      this.notes.unshift(note)
      return note
    },

    updateNote(id: string, data: NoteFormData): void {
      const index = this.notes.findIndex((n) => n.id === id)
      if (index !== -1) {
        this.notes[index] = {
          ...this.notes[index],
          title: data.title.trim() || 'Untitled Note',
          todos: data.todos.map((t) => ({ ...t })),
          updatedAt: new Date().toISOString()
        }
      }
    },

    deleteNote(id: string): void {
      this.notes = this.notes.filter((n) => n.id !== id)
    },

    addTodoToNote(noteId: string, text: string): void {
      const note = this.notes.find((n) => n.id === noteId)
      if (note) {
        note.todos.push({ id: generateId(), text, completed: false })
        note.updatedAt = new Date().toISOString()
      }
    }
  },

  persist: true
})
