import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useShortcuts } from '../use-shortcuts'

describe('useShortcuts', () => {
  const actions = {
    h: vi.fn(),
    'Shift+H': vi.fn(),
    '+': vi.fn(),
    'Shift+ArrowUp': vi.fn(),
    ' ': vi.fn(),
  }

  function Page() {
    useShortcuts(actions)
    return (
      <>
        <input aria-label="gap" />
        <button>Press</button>
      </>
    )
  }

  beforeEach(() => {
    vi.clearAllMocks()
    render(<Page />)
  })

  afterEach(cleanup)

  it('calls the action of a listed key', () => {
    fireEvent.keyDown(document.body, { key: 'h' })

    expect(actions.h).toHaveBeenCalledOnce()
  })

  it.each([
    ['H', 'Shift+H'],
    ['ArrowUp', 'Shift+ArrowUp'],
  ] as const)('calls the Shift action only for Shift with %s', (key, name) => {
    fireEvent.keyDown(document.body, { key, shiftKey: true })

    expect(actions[name]).toHaveBeenCalledOnce()
    expect(actions.h).not.toHaveBeenCalled()
  })

  it('calls the action of a symbol typed with Shift', () => {
    fireEvent.keyDown(document.body, { key: '+', shiftKey: true })

    expect(actions['+']).toHaveBeenCalledOnce()
  })

  it.each([{ metaKey: true }, { ctrlKey: true }, { altKey: true }, { repeat: true }])(
    'calls nothing when the key comes with %j',
    (init) => {
      fireEvent.keyDown(document.body, { key: 'h', ...init })

      expect(actions.h).not.toHaveBeenCalled()
    },
  )

  it('calls nothing for a key typed in a field', () => {
    fireEvent.keyDown(document.querySelector('input') as Element, { key: 'h' })

    expect(actions.h).not.toHaveBeenCalled()
  })

  it('leaves Space on a button to the button', () => {
    fireEvent.keyDown(document.querySelector('button') as Element, { key: ' ' })

    expect(actions[' ']).not.toHaveBeenCalled()
  })

  it('repeats an arrow key that is held', () => {
    fireEvent.keyDown(document.body, { key: 'ArrowUp', shiftKey: true, repeat: true })

    expect(actions['Shift+ArrowUp']).toHaveBeenCalledOnce()
  })
})
