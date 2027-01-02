import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useDrag } from '../use-drag'

describe('useDrag', () => {
  const startDragging = () => {
    document.body.innerHTML = '<p data-post-id="2"><b>Trams</b></p><p data-asset-id="3">Boats</p>'
    const onDragOver = vi.fn()
    const onDrop = vi.fn()
    const options = { attribute: 'data-post-id', onDrop }
    const { result } = renderHook(() => useDrag(onDragOver, options))
    act(() => result.current.startDrag('1'))
    return { onDragOver, onDrop, result }
  }
  const query = (selector: string) => document.querySelector(selector) as Element

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('tells what the pointer is over by the attribute it was given', () => {
    const { onDragOver } = startDragging()

    fireEvent.pointerMove(query('b'))
    fireEvent.pointerMove(query('[data-asset-id]'))

    expect(onDragOver).toHaveBeenCalledExactlyOnceWith('1', '2')
  })

  it.each(['pointerUp', 'pointerCancel'] as const)('calls onDrop once at %s', (name) => {
    const { onDrop, result } = startDragging()

    act(() => void fireEvent[name](window))
    act(() => void fireEvent[name](window))

    expect(onDrop).toHaveBeenCalledOnce()
    expect(result.current.draggedId).toBeNull()
  })
})
