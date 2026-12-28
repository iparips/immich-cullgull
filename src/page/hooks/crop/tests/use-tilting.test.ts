import { act, cleanup, renderHook } from '@testing-library/react'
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
})
