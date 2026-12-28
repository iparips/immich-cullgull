import { cleanup, fireEvent, render, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Shortcut } from '../shortcut'
import { type ShortcutsPaneState, useShortcuts } from '../use-shortcuts'

describe('useShortcuts', () => {
  const actions = {
    h: vi.fn(),
    'Shift+H': vi.fn(),
    '+': vi.fn(),
    'Shift+ArrowUp': vi.fn(),
    ' ': vi.fn(),
    Escape: vi.fn(),
  }
  const viewShortcuts = [new Shortcut('Any', actions)]
  let pane: ShortcutsPaneState

  function Page() {
    pane = useShortcuts(viewShortcuts)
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

  it("returns the view's shortcuts, and ? itself", () => {
    expect(pane.shortcuts.map(({ label }) => label)).toEqual(['Any', 'Show or hide the shortcuts'])
  })

  it('opens the pane with ?, and closes it when pressed again', () => {
    fireEvent.keyDown(document.body, { key: '?', shiftKey: true })
    expect(pane.isOpen).toBe(true)

    fireEvent.keyDown(document.body, { key: '?', shiftKey: true })
    expect(pane.isOpen).toBe(false)
  })

  describe('while the pane is open', () => {
    beforeEach(() => {
      fireEvent.keyDown(document.body, { key: '?', shiftKey: true })
    })

    it("closes it on Escape, without the view's own Escape", () => {
      fireEvent.keyDown(document.body, { key: 'Escape' })

      expect(pane.isOpen).toBe(false)
      expect(actions.Escape).not.toHaveBeenCalled()
    })

    it('does nothing for a listed key, and stops the page scrolling on it', () => {
      const isLeftToBrowser = fireEvent.keyDown(document.body, { key: ' ' })

      expect(actions[' ']).not.toHaveBeenCalled()
      expect(isLeftToBrowser).toBe(false)
      expect(pane.isOpen).toBe(true)
    })

    it('leaves Space to a button in the pane', () => {
      const button = document.querySelector('button') as Element

      expect(fireEvent.keyDown(button, { key: ' ' })).toBe(true)
    })

    it('leaves a key held with Cmd to the browser', () => {
      expect(fireEvent.keyDown(document.body, { key: 'h', metaKey: true })).toBe(true)
    })
  })

  it('acts on a key pressed in a slider, and keeps it from the slider', () => {
    const tilt = vi.fn()
    renderHook(() => useShortcuts([new Shortcut('Tilt', { ArrowLeft: tilt })]))
    const slider = document.body.appendChild(document.createElement('input'))
    slider.type = 'range'

    const isLeftToSlider = fireEvent.keyDown(slider, { key: 'ArrowLeft' })

    expect(tilt).toHaveBeenCalledOnce()
    expect(isLeftToSlider).toBe(false)
    slider.remove()
  })

  describe('undo', () => {
    const undo = vi.fn()

    beforeEach(() => {
      undo.mockClear()
      renderHook(() => useShortcuts([new Shortcut('Undo', { z: undo })]))
    })

    it.each([
      ['Cmd', { metaKey: true }],
      ['Ctrl', { ctrlKey: true }],
    ])('is called with %s+Z, in place of what the browser does', (_, init) => {
      const isLeftToBrowser = fireEvent.keyDown(document.body, { key: 'z', ...init })

      expect(undo).toHaveBeenCalledOnce()
      expect(isLeftToBrowser).toBe(false)
    })

    it.each([
      ['Alt', { altKey: true }],
      ['Shift+Cmd', { metaKey: true, shiftKey: true }],
    ])('is not called with %s+Z', (_, init) => {
      fireEvent.keyDown(document.body, { key: 'z', ...init })

      expect(undo).not.toHaveBeenCalled()
    })

    it('leaves Cmd+Z in a field to the field', () => {
      const input = document.body.appendChild(document.createElement('input'))

      expect(fireEvent.keyDown(input, { key: 'z', metaKey: true })).toBe(true)

      expect(undo).not.toHaveBeenCalled()
      input.remove()
    })
  })
})
