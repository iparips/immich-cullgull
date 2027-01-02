import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView, aPostsView } from '../../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../../testUtils/a-suggestion'
import type { DeliveryView } from '../../../../wire/models/delivery-view'
import { usePosts } from '../../use-posts'

describe('usePosts, as it follows what is published', () => {
  const sending = (sentPhotos: number): DeliveryView => ({
    state: 'publishing',
    reason: null,
    fault: null,
    checkAfter: null,
    progress: { sentPhotos, totalPhotos: 4, isCreating: false },
  })
  const unknown = { ...sending(0), state: 'unknown', progress: null } as const
  const aViewOf = (delivery: DeliveryView | null) =>
    aPostsView({ groups: [aGroupView({ postId: 12, delivery })], loosePhotos: [aPhoto()] })
  const renderPosts = async (delivery: DeliveryView | null) => {
    const fake = aPostsApi({}, aViewOf(delivery))
    const { result } = renderHook(() => usePosts(fake.api))
    await act(() => vi.advanceTimersByTimeAsync(0))
    fake.readPosts.mockClear()
    const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
    const readDelivery = () => result.current.view?.groups[0].delivery
    return { fake, result, wait, readDelivery }
  }

  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows the progress a second after each answer, and keeps the other lists', async () => {
    const { fake, result, wait, readDelivery } = await renderPosts(sending(0))
    const loosePhotos = result.current.view?.loosePhotos
    fake.readDeliveries.mockResolvedValue([{ postId: 12, delivery: sending(1) }])

    await wait(999)
    expect(fake.readDeliveries).not.toHaveBeenCalled()
    await wait(1)
    expect(readDelivery()).toEqual(sending(1))
    await wait(1000)

    expect(fake.readDeliveries).toHaveBeenCalledTimes(2)
    expect(fake.readPosts).not.toHaveBeenCalled()
    expect(result.current.view?.loosePhotos).toBe(loosePhotos)
  })

  it('reads the view once a group changed its state, and then no more', async () => {
    const { fake, wait, readDelivery } = await renderPosts(sending(3))
    fake.readDeliveries.mockResolvedValue([])
    fake.readPosts.mockResolvedValue(aViewOf(null))

    await wait(1000)
    expect(readDelivery()).toBeNull()
    await wait(20_000)

    expect(fake.readPosts).toHaveBeenCalledOnce()
    expect(fake.readDeliveries).toHaveBeenCalledOnce()
  })

  it('waits five seconds between the reads while a group is unknown', async () => {
    const { fake, wait } = await renderPosts(unknown)
    fake.readDeliveries.mockResolvedValue([{ postId: 12, delivery: unknown }])

    await wait(4999)
    expect(fake.readDeliveries).not.toHaveBeenCalled()
    await wait(1)
    await wait(5000)

    expect(fake.readDeliveries).toHaveBeenCalledTimes(2)
  })

  describe('when Mistral writes for a group', () => {
    const aWrittenView = (awaitedCount: number, delivery: DeliveryView | null = null) => {
      const suggestion = aSuggestionView({ state: 'writing', awaitedCount })
      const written = aGroupView({ postId: 13, suggestion })
      return aPostsView({ groups: [aGroupView({ postId: 12, delivery }), written] })
    }
    const renderWriting = async (delivery: DeliveryView | null = null) => {
      const { fake, result, wait } = await renderPosts(null)
      fake.readDeliveries.mockResolvedValue(delivery ? [{ postId: 12, delivery }] : [])
      fake.readSuggestions.mockResolvedValue([{ postId: 13, awaitedCount: 2 }])
      act(() => result.current.showView(aWrittenView(2, delivery)))
      return { fake, result, wait }
    }

    it('reads after two seconds, and not the view while the number of texts stays', async () => {
      const { fake, wait } = await renderWriting()

      await wait(1999)
      expect(fake.readSuggestions).not.toHaveBeenCalled()
      await wait(1)
      await wait(2000)

      expect(fake.readSuggestions).toHaveBeenCalledTimes(2)
      expect(fake.readPosts).not.toHaveBeenCalled()
    })

    it.each([
      ['another text was written', [{ postId: 13, awaitedCount: 1 }]],
      ['the writing ended', []],
    ])('reads the view once %s', async (_, progress) => {
      const { fake, result, wait } = await renderWriting()
      const changed = aPostsView({ groups: [aGroupView({ caption: 'Suggested' })] })
      fake.readSuggestions.mockResolvedValue(progress)
      fake.readPosts.mockResolvedValue(changed)

      await wait(2000)

      expect(result.current.view).toEqual(changed)
    })

    it('reads each second while another group is publishing', async () => {
      const { fake, wait } = await renderWriting(sending(0))

      await wait(1000)
      await wait(1000)

      expect(fake.readSuggestions).toHaveBeenCalledTimes(2)
    })
  })

  it('reads again when a read failed', async () => {
    const { fake, wait, readDelivery } = await renderPosts(sending(0))
    fake.readDeliveries
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValue([{ postId: 12, delivery: sending(2) }])

    await wait(1000)
    expect(readDelivery()).toEqual(sending(0))
    await wait(1000)

    expect(readDelivery()).toEqual(sending(2))
  })

  it('drops an answer that the view changed under', async () => {
    const { fake, result, wait, readDelivery } = await renderPosts(sending(0))
    const { promise, resolve } = Promise.withResolvers<[]>()
    fake.readDeliveries.mockReturnValueOnce(promise)
    await wait(1000)

    act(() => result.current.showView(aViewOf(unknown)))
    await act(async () => {
      resolve([])
      await promise
    })

    expect(fake.readDeliveries).toHaveBeenCalledOnce()
    expect(readDelivery()).toEqual(unknown)
  })

  it('reads nothing when no group is publishing or unknown', async () => {
    const { fake, wait } = await renderPosts({ ...unknown, state: 'failed' })

    await wait(20_000)

    expect(fake.readDeliveries).not.toHaveBeenCalled()
  })

  it.each(['publish', 'checkAgain'] as const)('shows what %s answers with', async (name) => {
    const { fake, result, readDelivery } = await renderPosts(null)
    const request = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos: [] }
    fake[name].mockResolvedValue(aViewOf(unknown))

    await act(() => result.current[name](12, request))

    expect(fake[name].mock.calls[0][0]).toBe(12)
    expect(readDelivery()).toEqual(unknown)
  })

  it.each(['publish', 'checkAgain'] as const)('throws from %s when refused', async (name) => {
    const { fake, result } = await renderPosts(null)
    const request = { username: 'ada', server: 'pixelfed.example', caption: 'Trams', photos: [] }
    fake[name].mockRejectedValue(new Error('No'))

    await expect(result.current[name](12, request)).rejects.toThrow('No')
  })
})
