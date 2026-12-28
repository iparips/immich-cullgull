import { act, cleanup, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTilting } from '../use-tilting'

describe('useTilting', () => {
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
  const renderTilt = () => renderHook(({ tilt }) => useTilting(tilt), { initialProps: { tilt: 1 } })

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('is false at the start', () => {
    expect(renderTilt().result.current).toBe(false)
  })

  it('is true for a second after the last change', () => {
    const { result, rerender } = renderTilt()

    rerender({ tilt: 2 })
    wait(900)
    rerender({ tilt: 1 })
    wait(900)
    expect(result.current).toBe(true)

    wait(100)
    expect(result.current).toBe(false)
  })

  it.each([
    ['let go', fireEvent.pointerUp],
    ['taken away', fireEvent.pointerCancel],
    ['let go unnoticed, and moves on', fireEvent.pointerMove],
  ])('stays true while the pointer is held, until a second after it is %s', (_, releaseFn) => {
    const { result, rerender } = renderTilt()

    fireEvent.pointerDown(document.body)
    rerender({ tilt: 2 })
    wait(5000)
    expect(result.current).toBe(true)

    releaseFn(document.body)
    wait(900)
    expect(result.current).toBe(true)
    wait(100)
    expect(result.current).toBe(false)
  })

  it('stays false when the pointer is held without tilting', () => {
    const { result } = renderTilt()

    fireEvent.pointerDown(document.body)

    expect(result.current).toBe(false)
  })
})
