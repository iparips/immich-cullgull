import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FullSizeLoader } from '../../../compare'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { useFullSizePhotos } from '../use-full-size-photos'

describe('useFullSizePhotos', () => {
  const photos = [aPhoto({ id: 'a' }), aPhoto({ id: 'b' })]
  let fake: ReturnType<typeof aPageApi>
  const openGroup = () =>
    renderHook((props) => useFullSizePhotos(fake.api, photos, props.shownIds, 1_000), {
      initialProps: { shownIds: 'a b' },
    })

  beforeEach(() => {
    fake = aPageApi()
    fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    vi.spyOn(FullSizeLoader.prototype, 'setShown')
    vi.spyOn(FullSizeLoader.prototype, 'close')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("opens a loader with the group's photos", async () => {
    openGroup()
    await act(() => Promise.resolve())

    expect(fake.downloadFullSize.mock.calls.map(([photo]) => photo)).toEqual(photos)
  })

  it('renders again when a photo changes', async () => {
    fake.downloadFullSize.mockRejectedValue(new Error('broken'))
    const onRender = vi.fn()
    renderHook(() => {
      const loader = useFullSizePhotos(fake.api, photos, 'a b', 1_000)
      onRender(loader.getStatus('a'))
    })

    await act(() => Promise.resolve())

    expect(onRender).toHaveBeenLastCalledWith('failed')
  })

  it('passes the shown photos on to the same loader when a photo leaves the view', () => {
    const { result, rerender } = openGroup()
    const loader = result.current

    rerender({ shownIds: 'a' })

    expect(FullSizeLoader.prototype.setShown).toHaveBeenLastCalledWith(['a'])
    expect(result.current).toBe(loader)
  })

  it('closes the loader when the view closes', () => {
    openGroup().unmount()

    expect(FullSizeLoader.prototype.close).toHaveBeenCalledOnce()
  })
})
