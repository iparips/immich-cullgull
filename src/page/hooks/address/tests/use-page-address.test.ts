import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moveInHistory } from '../../../../testUtils/move-in-history'
import { AlbumAddress } from '../../../address/album-address'
import { usePageAddress } from '../use-page-address'

const grid = AlbumAddress.build('album-1')
const photo = grid.moveToPhoto('a')
const getPath = () => window.location.pathname

describe('usePageAddress', () => {
  const openAt = (path: string) => {
    window.history.replaceState(null, '', path)
    return renderHook(() => usePageAddress())
  }

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('leaves scrolling to the page', () => {
    window.history.scrollRestoration = 'auto'

    openAt('/')

    expect(window.history.scrollRestoration).toBe('manual')
  })

  it('replaces an unknown path with the list of albums', () => {
    const stepCount = window.history.length

    const { result } = openAt('/nowhere')

    expect(result.current.address).toBeNull()
    expect(getPath()).toBe('/')
    expect(window.history.length).toBe(stepCount)
  })

  describe('at the grid, with a notice', () => {
    let result: { current: ReturnType<typeof usePageAddress> }
    let unmount: () => void

    beforeEach(() => {
      ;({ result, unmount } = openAt('/album/album-1/photo/gone'))
      act(() => result.current.replace(grid, 'It has gone.'))
    })

    it('has the address and the notice given to replace, at the same step', () => {
      expect(result.current).toMatchObject({ address: grid, notice: 'It has gone.', step: 0 })
      expect(getPath()).toBe('/album/album-1')
    })

    it('adds a step on push, and clears the notice', () => {
      const stepCount = window.history.length

      act(() => result.current.push(photo))

      expect(result.current).toMatchObject({ address: photo, notice: null, step: 1 })
      expect(getPath()).toBe('/album/album-1/photo/a')
      expect(window.history.length).toBe(stepCount + 1)
    })

    it('pushes from the step that shows, and not from an earlier one', () => {
      const { pushFrom } = result.current
      act(() => pushFrom(0, photo))
      expect(result.current.address).toBe(photo)

      act(() => pushFrom(0, grid))

      expect(result.current.address).toBe(photo)
    })

    it('has the earlier address and no notice on going back, one step on', async () => {
      act(() => result.current.push(photo))
      act(() => result.current.replace(photo, 'It has gone.'))

      await moveInHistory(-1)

      expect(result.current).toMatchObject({ address: grid, notice: null, step: 2 })
    })

    it('no longer follows the browser once unmounted', async () => {
      act(() => result.current.push(photo))
      unmount()

      await moveInHistory(-1)

      expect(result.current.address).toBe(photo)
    })

    it('shows an address whose step the browser drops, and adds the step later', () => {
      vi.useFakeTimers()
      const pushState = vi.spyOn(window.history, 'pushState').mockImplementationOnce(() => {})

      act(() => result.current.push(photo))
      expect(result.current.address).toBe(photo)
      expect(getPath()).toBe('/album/album-1')

      act(() => vi.advanceTimersByTime(5000))
      expect(getPath()).toBe('/album/album-1/photo/a')
      expect(pushState).toHaveBeenCalledTimes(2)
    })
  })
})
