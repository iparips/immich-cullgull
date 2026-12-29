import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubElementSize, stubResizeObserver } from '../../../../testUtils/fake-layout'
import { useFrameSize } from '../use-frame-size'

describe('useFrameSize', () => {
  const area = { current: document.createElement('div') }

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it.each([
    [2, { width: 900, height: 450 }],
    [0.5, { width: 270, height: 540 }],
  ])('gives the largest box of the shape %d within 90%% of the area', (aspect, size) => {
    stubResizeObserver()
    stubElementSize(1000, 600)

    const { result } = renderHook(() => useFrameSize(area, aspect))

    expect(result.current).toEqual(size)
  })

  it('measures again after a resize', () => {
    const resize = stubResizeObserver()
    stubElementSize(1000, 600)
    const { result } = renderHook(() => useFrameSize(area, 2))

    stubElementSize(500, 600)
    act(resize)

    expect(result.current).toEqual({ width: 450, height: 225 })
  })
})
