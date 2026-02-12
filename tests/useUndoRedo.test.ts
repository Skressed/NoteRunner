import { describe, it, expect, beforeEach } from 'vitest'
import { useUndoRedo } from '../composables/useUndoRedo'

const makeInitial = () => ({
  title: 'Initial Title',
  todos: [{ id: '1', text: 'Task 1', completed: false }]
})

describe('useUndoRedo composable', () => {
  it('initializes with the provided state', () => {
    const initial = makeInitial()
    const { current, canUndo, canRedo } = useUndoRedo(initial)

    expect(current.value.title).toBe('Initial Title')
    expect(current.value.todos).toHaveLength(1)
    expect(canUndo.value).toBe(false)
    expect(canRedo.value).toBe(false)
  })

  it('pushes new states to history', () => {
    const { canUndo, canRedo, push } = useUndoRedo(makeInitial())

    expect(canUndo.value).toBe(false)

    push({ title: 'Updated Title', todos: [] })

    expect(canUndo.value).toBe(true)
    expect(canRedo.value).toBe(false)
  })

  it('undo returns previous state', () => {
    const initial = makeInitial()
    const { current, push, undo } = useUndoRedo(initial)

    push({ title: 'Second', todos: [] })
    expect(current.value.title).toBe('Second')

    const prev = undo()
    expect(prev?.title).toBe('Initial Title')
    expect(current.value.title).toBe('Initial Title')
  })

  it('redo returns next state after undo', () => {
    const { push, undo, redo, canRedo } = useUndoRedo(makeInitial())

    push({ title: 'Second', todos: [] })
    undo()
    expect(canRedo.value).toBe(true)

    const next = redo()
    expect(next?.title).toBe('Second')
  })

  it('undo returns null when no history', () => {
    const { undo } = useUndoRedo(makeInitial())
    const result = undo()
    expect(result).toBeNull()
  })

  it('redo returns null when at latest state', () => {
    const { push, redo } = useUndoRedo(makeInitial())
    push({ title: 'Second', todos: [] })
    const result = redo()
    expect(result).toBeNull()
  })

  it('clears redo history when new state is pushed after undo', () => {
    const { push, undo, canRedo } = useUndoRedo(makeInitial())

    push({ title: 'Second', todos: [] })
    push({ title: 'Third', todos: [] })
    undo() // back to Second
    undo() // back to Initial

    push({ title: 'Branched', todos: [] }) // new branch

    expect(canRedo.value).toBe(false)
  })

  it('reset clears all history to a new initial state', () => {
    const { push, reset, canUndo, current } = useUndoRedo(makeInitial())

    push({ title: 'Second', todos: [] })
    push({ title: 'Third', todos: [] })

    reset({ title: 'Reset State', todos: [] })

    expect(canUndo.value).toBe(false)
    expect(current.value.title).toBe('Reset State')
  })

  it('deep clones state to prevent mutation issues', () => {
    const initial = makeInitial()
    const { current, push } = useUndoRedo(initial)

    const stateRef = current.value
    push({ title: 'New', todos: [{ id: '2', text: 'New task', completed: true }] })

    // Original state reference should not be mutated
    expect(stateRef.title).toBe('Initial Title')
  })
})
